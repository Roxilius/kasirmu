"use client";

import { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Modal } from "@/features/owner/shared/components/modal";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { submitOpnameAction } from "@/features/owner/stok/actions";
import { COLORS, BRAND, WARN, WARN_BG } from "@/shared/lib/theme";
import type { StockEntry, StockOpname, Outlet } from "@kasirmu/types";

/** Bangun template opname dari stok (cermin getStockOpnameTemplate di service). */
function buildOpnameTemplate(stock: StockEntry[], outletId: string): StockOpname {
  const outletStock = stock.filter((s) => s.outletId === outletId);
  return {
    id: crypto.randomUUID(),
    outletId,
    outletName: outletStock[0]?.outletName ?? "",
    date: new Date().toISOString().split("T")[0],
    status: "draft",
    items: outletStock.map((s) => ({
      productId: s.productId,
      productName: s.productName,
      variantId: s.variantId,
      variantName: s.variantName,
      variantSku: s.variantSku,
      unit: s.unit,
      systemQty: s.stokSaat,
      physicalQty: s.stokSaat,
      diff: 0,
    })),
  };
}

interface OpnameModalProps {
  open: boolean;
  stock: StockEntry[];
  outlets: Outlet[];
  onClose: () => void;
  onSuccess: () => void;
}

export function OpnameModal({ open, stock, outlets, onClose, onSuccess }: OpnameModalProps) {
  // Outlet terpilih; kosong = belum dipilih → fallback ke outlet pertama dari backend.
  const [outletId, setOutletId] = useState("");
  const selectedOutletId = outletId || outlets[0]?.id || "";
  // Override stok fisik per produk; template diturunkan dari stok (read-only).
  const [physical, setPhysical] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  // Hasil submit (berisi nomor dokumen OPN-… dari server) — tampilkan sebelum tutup.
  const [submitted, setSubmitted] = useState<StockOpname | null>(null);

  const opname = useMemo<StockOpname>(() => {
    const base = buildOpnameTemplate(stock, selectedOutletId);
    return {
      ...base,
      items: base.items.map((item) => {
        const phys = physical[item.variantId] ?? item.systemQty;
        return { ...item, physicalQty: phys, diff: phys - item.systemQty };
      }),
    };
  }, [stock, selectedOutletId, physical]);

  const changeOutlet = (id: string) => {
    setOutletId(id);
    setPhysical({});
  };

  const updatePhysical = (variantId: string, physicalQty: number) =>
    setPhysical((prev) => ({ ...prev, [variantId]: physicalQty }));

  const handleSubmit = async () => {
    setSaving(true);
    const result = await submitOpnameAction(opname);
    setSaving(false);
    setPhysical({});
    setSubmitted(result); // tampilkan nomor dokumen sebelum menutup
  };

  const handleDone = () => {
    setSubmitted(null);
    onSuccess();
  };

  const diffItems = opname.items.filter((i) => i.diff !== 0);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Stok Opname"
      size="max-w-2xl"
      subtitle="Bandingkan stok sistem dengan stok fisik"
    >
      {submitted ? (
        <div className="py-8 flex flex-col items-center text-center gap-3">
          <CheckCircle2 size={40} style={{ color: BRAND }} />
          <div>
            <p className="text-[15px] font-medium text-gray-900">Opname tersimpan</p>
            <p className="text-[12px] text-gray-500 mt-1">
              No. <span className="font-mono font-medium text-gray-700">{submitted.code}</span>
              {" · "}
              {submitted.outletName} · {submitted.date}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDone}
            className="mt-2 px-5 py-2 text-[13px] font-medium text-white rounded-lg"
            style={{ background: BRAND }}
          >
            Selesai
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-[12px] font-medium text-gray-700 shrink-0">Outlet:</label>
            <SearchableSelect
              className="min-w-52"
              value={selectedOutletId}
              onChange={changeOutlet}
              options={outlets.map((o) => ({ value: o.id, label: o.name }))}
            />
          </div>

          {diffItems.length > 0 && (
            <div
              className="px-3 py-2.5 rounded-lg text-[12px]"
              style={{ background: WARN_BG, color: WARN }}
            >
              {diffItems.length} produk memiliki selisih — adjustment otomatis saat submit.
            </div>
          )}

          {opname.items.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-[13px] text-gray-400">
              Tidak ada produk untuk outlet ini.
            </div>
          ) : (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto max-h-85 overflow-y-auto">
                <table className="w-full text-[12px]">
                  <thead className="sticky top-0 bg-gray-50 z-10">
                    <tr className="border-b border-gray-100">
                      <th className="text-left px-3 py-2.5 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                        Produk
                      </th>
                      <th className="text-right px-3 py-2.5 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                        Sistem
                      </th>
                      <th className="text-right px-3 py-2.5 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                        Fisik
                      </th>
                      <th className="text-right px-3 py-2.5 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                        Selisih
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {opname.items.map((item) => {
                      const hasDiff = item.diff !== 0;
                      return (
                        <tr
                          key={item.variantId}
                          className="border-b border-gray-50"
                          style={
                            hasDiff
                              ? { background: item.diff < 0 ? COLORS.goldBg : COLORS.brandBg }
                              : undefined
                          }
                        >
                          <td className="px-3 py-2">
                            <div className="font-medium text-gray-900">
                              {item.productName}
                              <span className="text-gray-400 font-normal">
                                {" "}
                                · {item.variantName}
                              </span>
                            </div>
                            <div className="text-[10px] text-gray-400 font-mono">
                              {item.variantSku}
                            </div>
                          </td>
                          <td className="px-3 py-2 text-right text-gray-600">
                            {item.systemQty} {item.unit}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <input
                              type="number"
                              min={0}
                              value={item.physicalQty}
                              onChange={(e) =>
                                updatePhysical(item.variantId, Number(e.target.value))
                              }
                              className="w-16 text-right px-2 py-1 text-[12px] border border-gray-200 rounded focus:outline-none focus:border-gray-400"
                            />
                          </td>
                          <td className="px-3 py-2 text-right font-medium">
                            {hasDiff ? (
                              <span
                                style={{
                                  color: item.diff > 0 ? COLORS.brandDark2 : COLORS.roseErrFg,
                                }}
                              >
                                {item.diff > 0 ? "+" : ""}
                                {item.diff}
                              </span>
                            ) : (
                              <span className="text-gray-300">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 pt-1 border-t border-gray-100">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving || opname.items.length === 0}
              className="px-5 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
              style={{ background: BRAND }}
            >
              {saving ? "Menyimpan..." : "Submit Opname"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[13px] text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
