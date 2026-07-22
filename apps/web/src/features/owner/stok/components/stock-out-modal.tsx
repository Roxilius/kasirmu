"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/features/owner/shared/components/modal";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { stockOutAction } from "@/features/owner/stok/actions";
import { BRAND, ERR, ERR_BG } from "@/shared/lib/theme";
import { STOCK_OUT_REASONS, STOCK_OUT_REASON_LABELS } from "@kasirmu/constants";
import type { Outlet, Product } from "@kasirmu/types";
import type { StockOutItem } from "@/features/owner/stok/types";

const REASONS = STOCK_OUT_REASONS.map((value) => ({
  value,
  label: STOCK_OUT_REASON_LABELS[value],
}));

interface StockOutModalProps {
  open: boolean;
  products: Product[];
  outlets: Outlet[];
  onClose: () => void;
  onSuccess: () => void;
}

export function StockOutModal({ open, products, outlets, onClose, onSuccess }: StockOutModalProps) {
  const [outletId, setOutletId] = useState(() => outlets[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [items, setItems] = useState<StockOutItem[]>([
    { productId: "", productName: "", variantId: "", variantName: "", qty: 1, reason: "rusak" },
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputCls =
    "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";

  const updateItem = <K extends keyof StockOutItem>(i: number, key: K, val: StockOutItem[K]) =>
    setItems((prev) => prev.map((item, idx) => (idx === i ? { ...item, [key]: val } : item)));

  const selectProduct = (i: number, productId: string) => {
    const p = products.find((x) => x.id === productId);
    const v = p?.variants[0];
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === i
          ? {
              ...item,
              productId,
              productName: p?.name ?? "",
              variantId: v?.id ?? "",
              variantName: v?.name ?? "",
            }
          : item,
      ),
    );
  };

  const selectVariant = (i: number, variantId: string) => {
    const p = products.find((x) => x.id === items[i].productId);
    const v = p?.variants.find((x) => x.id === variantId);
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === i ? { ...item, variantId, variantName: v?.name ?? "" } : item,
      ),
    );
  };

  const handleSubmit = async () => {
    if (items.some((it) => !it.productId || !it.variantId || it.qty <= 0)) {
      setError("Lengkapi semua baris item.");
      return;
    }
    setSaving(true);
    setError(null);
    await stockOutAction({ outletId, items, note });
    setSaving(false);
    setItems([
      { productId: "", productName: "", variantId: "", variantName: "", qty: 1, reason: "rusak" },
    ]);
    setNote("");
    onSuccess();
  };

  return (
    <Modal open={open} onClose={onClose} title="Catat Stok Keluar" size="max-w-xl">
      {error && (
        <div
          className="mb-3 px-4 py-3 rounded-lg text-[13px]"
          style={{ background: ERR_BG, color: ERR }}
        >
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">Outlet</label>
            <SearchableSelect
              className="w-full"
              value={outletId}
              onChange={setOutletId}
              options={outlets.map((o) => ({ value: o.id, label: o.name }))}
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">
              Catatan (opsional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="cth. Pengecekan rutin"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <div className="text-[13px] font-medium text-gray-700 mb-2">Daftar Produk</div>
          <div className="space-y-2">
            <div className="grid grid-cols-[1fr_60px_110px_28px] gap-2 px-1">
              <span className="text-[11px] text-gray-400">Produk</span>
              <span className="text-[11px] text-gray-400">Qty</span>
              <span className="text-[11px] text-gray-400">Alasan</span>
              <span />
            </div>
            {items.map((item, i) => {
              const p = products.find((x) => x.id === item.productId);
              return (
                <div key={i} className="space-y-1">
                  <div className="grid grid-cols-[1fr_60px_110px_28px] gap-2">
                    <SearchableSelect
                      className="w-full"
                      value={item.productId}
                      onChange={(v) => selectProduct(i, v)}
                      options={[
                        { value: "", label: "-- Pilih Produk --" },
                        ...products.map((pr) => ({ value: pr.id, label: pr.name })),
                      ]}
                    />
                    <input
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) => updateItem(i, "qty", Number(e.target.value))}
                      className={inputCls}
                    />
                    <SearchableSelect
                      className="w-full"
                      value={item.reason}
                      onChange={(v) => updateItem(i, "reason", v as StockOutItem["reason"])}
                      options={REASONS.map((r) => ({ value: r.value, label: r.label }))}
                    />
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((_, idx) => idx !== i))}
                      disabled={items.length === 1}
                      className="flex items-center justify-center w-7 h-8 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500 self-center disabled:opacity-40"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  {p && p.variants.length > 1 && (
                    <SearchableSelect
                      className="w-full max-w-xs"
                      value={item.variantId}
                      onChange={(v) => selectVariant(i, v)}
                      options={p.variants.map((v) => ({ value: v.id, label: `Varian: ${v.name}` }))}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() =>
              setItems((p) => [
                ...p,
                {
                  productId: "",
                  productName: "",
                  variantId: "",
                  variantName: "",
                  qty: 1,
                  reason: "rusak",
                },
              ])
            }
            className="flex items-center gap-1.5 text-[12px] font-medium mt-2"
            style={{ color: BRAND }}
          >
            <Plus size={13} /> Tambah Baris
          </button>
        </div>

        <div className="flex items-center gap-3 pt-1 border-t border-gray-100">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="px-5 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
            style={{ background: BRAND }}
          >
            {saving ? "Menyimpan..." : "Simpan Stok Keluar"}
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
    </Modal>
  );
}
