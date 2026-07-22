"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/features/owner/shared/components/modal";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { CurrencyInput } from "@/shared/ui/currency-input";
import { stockInAction } from "@/features/owner/stok/actions";
import { COLORS, BRAND, BRAND_LIGHT, ERR, ERR_BG } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import type { Outlet, Product, ProductVariant } from "@kasirmu/types";

interface LineItem {
  productId: string;
  variantId: string; // unit jual = varian (stok di-key per varian)
  selectedUnit: string; // unit yang dipilih user ("base" atau nama konversi)
  qtyInput: number; // qty yang diinput user (dalam selectedUnit)
  hargaBeliInput: number; // harga beli per selectedUnit
}

function getVariant(p: Product | undefined, variantId: string): ProductVariant | undefined {
  return p?.variants.find((v) => v.id === variantId);
}

/** Resolve UOM options: base unit (harga dari varian) + konversi (per produk). */
function getUomOptions(product: Product, variant: ProductVariant | undefined) {
  const base = [
    {
      name: product.unit,
      factor: 1,
      hargaBeli: variant?.hargaBeli ?? 0,
      hargaJual: variant?.hargaJual ?? 0,
    },
  ];
  const conversions = (product.uomConversions ?? []).map((u) => ({
    name: u.name,
    factor: u.factor,
    hargaBeli: u.hargaBeli,
    hargaJual: u.hargaJual,
  }));
  return [...base, ...conversions];
}

interface StockInModalProps {
  open: boolean;
  products: Product[];
  outlets: Outlet[];
  onClose: () => void;
  onSuccess: () => void;
}

export function StockInModal({ open, products, outlets, onClose, onSuccess }: StockInModalProps) {
  const [outletId, setOutletId] = useState(() => outlets[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [items, setItems] = useState<LineItem[]>([
    { productId: "", variantId: "", selectedUnit: "", qtyInput: 1, hargaBeliInput: 0 },
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inp =
    "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";

  /** When user picks a product, default to its first variant + base unit + auto-fill harga */
  const selectProduct = (i: number, productId: string) => {
    const p = products.find((x) => x.id === productId);
    const v = p?.variants[0];
    setItems((prev) =>
      prev.map((item, idx) =>
        idx !== i
          ? item
          : {
              ...item,
              productId,
              variantId: v?.id ?? "",
              selectedUnit: p?.unit ?? "",
              hargaBeliInput: v?.hargaBeli ?? 0,
              qtyInput: 1,
            },
      ),
    );
  };

  /** When user changes variant, reset to base unit + auto-fill harga beli varian */
  const selectVariant = (i: number, variantId: string) => {
    const p = products.find((x) => x.id === items[i].productId);
    const v = getVariant(p, variantId);
    setItems((prev) =>
      prev.map((item, idx) =>
        idx !== i
          ? item
          : { ...item, variantId, selectedUnit: p?.unit ?? "", hargaBeliInput: v?.hargaBeli ?? 0 },
      ),
    );
  };

  /** When user changes unit, auto-fill harga beli for that unit */
  const selectUnit = (i: number, unitName: string) => {
    const p = products.find((x) => x.id === items[i].productId);
    if (!p) return;
    const uomOpts = getUomOptions(p, getVariant(p, items[i].variantId));
    const uom = uomOpts.find((u) => u.name === unitName);
    setItems((prev) =>
      prev.map((item, idx) =>
        idx !== i ? item : { ...item, selectedUnit: unitName, hargaBeliInput: uom?.hargaBeli ?? 0 },
      ),
    );
  };

  const updateItem = <K extends keyof LineItem>(i: number, key: K, val: LineItem[K]) =>
    setItems((prev) => prev.map((item, idx) => (idx === i ? { ...item, [key]: val } : item)));

  /** Convert line item to base-unit qty and per-base-unit hargaBeli */
  const resolveItem = (item: LineItem) => {
    const p = products.find((x) => x.id === item.productId);
    if (!p) return null;
    const variant = getVariant(p, item.variantId);
    const uomOpts = getUomOptions(p, variant);
    const uom = uomOpts.find((u) => u.name === item.selectedUnit) ?? uomOpts[0];
    const qtyBase = item.qtyInput * uom.factor;
    const hargaPerBase = uom.factor > 1 ? item.hargaBeliInput / uom.factor : item.hargaBeliInput;
    return {
      productId: item.productId,
      productName: p.name,
      variantId: item.variantId,
      variantName: variant?.name ?? "",
      qty: qtyBase,
      hargaBeli: hargaPerBase,
      qtyDisplay: item.qtyInput,
      unitDisplay: item.selectedUnit,
    };
  };

  const totalNilai = items.reduce((sum, item) => {
    const p = products.find((x) => x.id === item.productId);
    if (!p) return sum;
    return sum + item.qtyInput * item.hargaBeliInput;
  }, 0);

  const handleSubmit = async () => {
    if (items.some((it) => !it.productId || !it.variantId || it.qtyInput <= 0)) {
      setError("Lengkapi semua baris item.");
      return;
    }
    const resolved = items.map(resolveItem).filter((r): r is NonNullable<typeof r> => r !== null);
    setSaving(true);
    setError(null);
    const noteWithUnits =
      note ||
      resolved
        .map(
          (r) =>
            `${r.qtyDisplay} ${r.unitDisplay} ${r.productName}${r.variantName ? ` (${r.variantName})` : ""}`,
        )
        .join(", ");
    await stockInAction({ outletId, items: resolved, note: noteWithUnits });
    setSaving(false);
    setItems([{ productId: "", variantId: "", selectedUnit: "", qtyInput: 1, hargaBeliInput: 0 }]);
    setNote("");
    onSuccess();
  };

  return (
    <Modal open={open} onClose={onClose} title="Catat Stok Masuk" size="max-w-2xl">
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
            <label className="block text-[12px] font-medium text-gray-700 mb-1">
              Outlet Tujuan
            </label>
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
              placeholder="cth. Pembelian dari Supplier Pak Agus"
              className={inp}
            />
          </div>
        </div>

        {/* Table header */}
        <div>
          <div className="text-[13px] font-medium text-gray-700 mb-2">Daftar Produk</div>
          <div className="grid grid-cols-[1fr_110px_70px_120px_28px] gap-2 px-1 mb-1">
            <span className="text-[11px] text-gray-400">Produk &amp; Varian</span>
            <span className="text-[11px] text-gray-400">Satuan</span>
            <span className="text-[11px] text-gray-400">Qty</span>
            <span className="text-[11px] text-gray-400">Harga Beli</span>
            <span />
          </div>

          <div className="space-y-2">
            {items.map((item, i) => {
              const p = products.find((x) => x.id === item.productId);
              const variant = getVariant(p, item.variantId);
              const uomOpts = p ? getUomOptions(p, variant) : [];
              const selectedUom = uomOpts.find((u) => u.name === item.selectedUnit);
              const qtyBase = selectedUom ? item.qtyInput * selectedUom.factor : item.qtyInput;

              return (
                <div key={i} className="space-y-1">
                  <div className="grid grid-cols-[1fr_110px_70px_120px_28px] gap-2">
                    {/* Product select */}
                    <SearchableSelect
                      className="w-full"
                      value={item.productId}
                      onChange={(v) => selectProduct(i, v)}
                      options={[
                        { value: "", label: "-- Pilih Produk --" },
                        ...products.map((p) => ({ value: p.id, label: p.name })),
                      ]}
                    />

                    {/* Unit select */}
                    <SearchableSelect
                      className="w-full"
                      value={item.selectedUnit}
                      onChange={(v) => selectUnit(i, v)}
                      disabled={!p}
                      options={
                        uomOpts.length === 0
                          ? [{ value: "", label: "—" }]
                          : uomOpts.map((u) => ({
                              value: u.name,
                              label: `${u.name}${u.factor > 1 ? ` (${u.factor} ${p?.unit})` : ""}`,
                            }))
                      }
                    />

                    {/* Qty */}
                    <input
                      type="number"
                      min={1}
                      value={item.qtyInput}
                      onChange={(e) => updateItem(i, "qtyInput", Number(e.target.value))}
                      className={inp}
                    />

                    {/* Harga beli per selected unit */}
                    <CurrencyInput
                      value={item.hargaBeliInput}
                      onChange={(v) => updateItem(i, "hargaBeliInput", v)}
                      className={inp}
                    />

                    {/* Remove */}
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((_, idx) => idx !== i))}
                      disabled={items.length === 1}
                      className="flex items-center justify-center w-7 h-8 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500 self-center disabled:opacity-40"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {/* Variant select — tampil bila produk punya >1 varian */}
                  {p && p.variants.length > 1 && (
                    <SearchableSelect
                      className="w-full max-w-xs"
                      value={item.variantId}
                      onChange={(v) => selectVariant(i, v)}
                      options={p.variants.map((v) => ({ value: v.id, label: `Varian: ${v.name}` }))}
                    />
                  )}

                  {/* Conversion hint */}
                  {p && selectedUom && selectedUom.factor > 1 && (
                    <div className="text-[10px] px-1" style={{ color: COLORS.brandDark2 }}>
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded"
                        style={{ background: BRAND_LIGHT }}
                      >
                        {item.qtyInput} {selectedUom.name} × {selectedUom.factor} = {qtyBase}{" "}
                        {p.unit} masuk ke stok
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={() =>
                setItems((prev) => [
                  ...prev,
                  {
                    productId: "",
                    variantId: "",
                    selectedUnit: "",
                    qtyInput: 1,
                    hargaBeliInput: 0,
                  },
                ])
              }
              className="flex items-center gap-1.5 text-[12px] font-medium"
              style={{ color: BRAND }}
            >
              <Plus size={13} /> Tambah Baris
            </button>
            <span className="text-[12px] text-gray-600">
              Total: <span className="font-medium text-gray-900">{fmtRp(totalNilai)}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1 border-t border-gray-100">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="px-5 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
            style={{ background: BRAND }}
          >
            {saving ? "Menyimpan..." : "Simpan Stok Masuk"}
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
