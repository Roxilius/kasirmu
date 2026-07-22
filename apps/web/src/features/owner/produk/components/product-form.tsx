"use client";

import { Plus, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type Control,
  type UseFormRegister,
  type UseFormSetValue,
  type UseFormGetValues,
} from "react-hook-form";
import { CurrencyInput } from "@/shared/ui/currency-input";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { COLORS, BRAND, BRAND_LIGHT, ERR, ERR_BG, INFO, INFO_BG } from "@/shared/lib/theme";
import {
  createProductAction,
  generateSkuAction,
  updateProductAction,
} from "@/features/owner/produk/actions";
import type { Category, Product, Uom } from "@kasirmu/types";
import type { ProductFormValues, ProductInput } from "@/features/owner/produk/types";

// ── Sub-komponen: daftar barcode per varian (1:N + satu primary) ──
function VariantBarcodeFields({
  control,
  register,
  setValue,
  getValues,
  variantIndex,
}: {
  control: Control<ProductFormValues>;
  register: UseFormRegister<ProductFormValues>;
  setValue: UseFormSetValue<ProductFormValues>;
  getValues: UseFormGetValues<ProductFormValues>;
  variantIndex: number;
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `variants.${variantIndex}.barcodes`,
  });
  const watched = useWatch({ control, name: `variants.${variantIndex}.barcodes` });

  const makePrimary = (k: number) => {
    const list = getValues(`variants.${variantIndex}.barcodes`) ?? [];
    list.forEach((_, idx) =>
      setValue(`variants.${variantIndex}.barcodes.${idx}.isPrimary`, idx === k),
    );
  };

  return (
    <div className="mt-2 pt-2 border-t border-gray-100">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-medium text-gray-500">Barcode (EAN/UPC)</span>
        <button
          type="button"
          onClick={() => append({ code: "", isPrimary: fields.length === 0 })}
          className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded"
          style={{ background: INFO_BG, color: INFO }}
        >
          <Plus size={10} /> Tambah Barcode
        </button>
      </div>
      {fields.length > 0 ? (
        <div className="space-y-1.5">
          {fields.map((field, k) => (
            <div key={field.id} className="grid grid-cols-[1fr_auto_24px] gap-1.5 items-center">
              <input
                className="w-full px-2 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400 font-mono"
                placeholder="cth. 8991002345678"
                {...register(`variants.${variantIndex}.barcodes.${k}.code`, { required: true })}
              />
              <label className="flex items-center gap-1 text-[10px] text-gray-500 cursor-pointer px-1">
                <input
                  type="radio"
                  checked={!!watched?.[k]?.isPrimary}
                  onChange={() => makePrimary(k)}
                />
                Utama
              </label>
              <button
                type="button"
                onClick={() => remove(k)}
                className="flex items-center justify-center w-6 h-6 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500"
              >
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[10px] text-gray-400 italic">
          Belum ada barcode — opsional (barang berkemasan pabrik).
        </p>
      )}
    </div>
  );
}

// ── Sub-komponen: tier harga grosir per varian ──
function VariantWholesaleFields({
  control,
  register,
  variantIndex,
  unit,
}: {
  control: Control<ProductFormValues>;
  register: UseFormRegister<ProductFormValues>;
  variantIndex: number;
  unit: string;
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `variants.${variantIndex}.wholesalePrices`,
  });

  return (
    <div className="mt-2 pt-2 border-t border-gray-100">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-medium text-gray-500">Harga Grosir</span>
        <button
          type="button"
          onClick={() => append({ minQty: 1, hargaJual: 0 })}
          className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded"
          style={{ background: INFO_BG, color: INFO }}
        >
          <Plus size={10} /> Tambah Tier
        </button>
      </div>
      {fields.length > 0 ? (
        <div className="space-y-1.5">
          <div className="grid grid-cols-[1fr_1fr_24px] gap-1.5">
            <span className="text-[10px] text-gray-400 pl-1">Min. Qty ({unit || "satuan"})</span>
            <span className="text-[10px] text-gray-400 pl-1">Harga Grosir (Rp)</span>
            <span />
          </div>
          {fields.map((field, j) => (
            <div key={field.id} className="grid grid-cols-[1fr_1fr_24px] gap-1.5 items-center">
              <input
                type="number"
                min={1}
                className="w-full px-2 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
                placeholder="cth. 10"
                {...register(`variants.${variantIndex}.wholesalePrices.${j}.minQty`, {
                  valueAsNumber: true,
                  min: 1,
                })}
              />
              <Controller
                name={`variants.${variantIndex}.wholesalePrices.${j}.hargaJual`}
                control={control}
                render={({ field }) => (
                  <CurrencyInput
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    className="border border-gray-200 rounded-md pr-2 py-1.5 text-[12px] focus:outline-none focus:border-gray-400"
                  />
                )}
              />
              <button
                type="button"
                onClick={() => remove(j)}
                className="flex items-center justify-center w-6 h-6 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500"
              >
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[10px] text-gray-400 italic">
          Belum ada tier &mdash; klik &ldquo;Tambah Tier&rdquo; untuk menambahkan.
        </p>
      )}
    </div>
  );
}

// ── Sub-komponen: kartu satu varian (SKU + harga + stok + barcode + grosir) ──
function VariantCard({
  control,
  register,
  setValue,
  getValues,
  index,
  unit,
  showName,
  onRemove,
}: {
  control: Control<ProductFormValues>;
  register: UseFormRegister<ProductFormValues>;
  setValue: UseFormSetValue<ProductFormValues>;
  getValues: UseFormGetValues<ProductFormValues>;
  index: number;
  unit: string;
  showName: boolean;
  onRemove?: () => void;
}) {
  const [genLoading, setGenLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inp =
    "w-full px-2.5 py-1.5 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";

  // Mode SKU disimpan di form (`skuAuto`) agar onSubmit tahu: Auto → kirim sku kosong (BE generate).
  const skuAuto = useWatch({ control, name: `variants.${index}.skuAuto` });
  const productName = useWatch({ control, name: "name" });
  const variantName = useWatch({ control, name: `variants.${index}.name` });

  /** SKU = inisial nama produk + nomor + (untuk varian bernama) suffix nama varian. */
  const buildSku = async (): Promise<string> => {
    const base = await generateSkuAction(getValues("name"));
    if (!showName) return base; // produk simpel → tanpa suffix
    const vn = (getValues(`variants.${index}.name`) ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    return vn ? `${base}-${vn.slice(0, 3)}` : base;
  };

  const handleGenerate = async () => {
    if (!getValues("name").trim()) return;
    setGenLoading(true);
    try {
      setValue(`variants.${index}.sku`, await buildSku());
    } finally {
      setGenLoading(false);
    }
  };

  // Mode Auto: regenerate (debounced) saat nama produk / nama varian berubah.
  useEffect(() => {
    if (!skuAuto || !productName?.trim()) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      void handleGenerate();
    }, 500);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productName, variantName, skuAuto]);

  return (
    <div className="border border-gray-100 rounded-lg p-2.5 space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {showName && (
          <div className="col-span-2">
            <p className="text-[10px] text-gray-400 mb-1">Nama Varian</p>
            <input
              className={inp}
              placeholder="cth. Regular / Large"
              {...register(`variants.${index}.name`, { required: showName })}
            />
          </div>
        )}
        <div className="col-span-2">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-gray-400">Kode SKU</p>
            <div className="flex items-center gap-1 text-[10px]">
              {([true, false] as const).map((auto) => (
                <button
                  key={String(auto)}
                  type="button"
                  onClick={() => setValue(`variants.${index}.skuAuto`, auto)}
                  className="px-1.5 py-0.5 rounded transition"
                  style={
                    skuAuto === auto
                      ? { background: BRAND_LIGHT, color: COLORS.brandDark2, fontWeight: 500 }
                      : { color: COLORS.gray400 }
                  }
                >
                  {auto ? "Auto" : "Manual"}
                </button>
              ))}
            </div>
          </div>
          <div className="relative">
            <input
              className={inp}
              placeholder={skuAuto ? "Otomatis — dibuat server saat simpan…" : "cth. KSU-001"}
              readOnly={skuAuto}
              style={
                skuAuto
                  ? { background: COLORS.gray50, color: COLORS.gray500, paddingRight: "2rem" }
                  : undefined
              }
              {...register(`variants.${index}.sku`)}
            />
            {skuAuto && (
              <button
                type="button"
                title="Pratinjau ulang"
                onClick={handleGenerate}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <RefreshCw size={13} className={genLoading ? "animate-spin" : ""} />
              </button>
            )}
          </div>
          {skuAuto && (
            <p className="text-[10px] text-gray-400 mt-0.5">
              Pratinjau; kode final unik dibuat server saat disimpan.
            </p>
          )}
        </div>
        <div>
          <p className="text-[10px] text-gray-400 mb-1">Harga Jual</p>
          <Controller
            name={`variants.${index}.hargaJual`}
            control={control}
            render={({ field }) => (
              <CurrencyInput
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                className="w-full border border-gray-200 rounded-md pr-3 py-1.5 text-[13px] focus:outline-none focus:border-gray-400"
              />
            )}
          />
        </div>
        <div>
          <p className="text-[10px] text-gray-400 mb-1">Harga Beli / HPP</p>
          <Controller
            name={`variants.${index}.hargaBeli`}
            control={control}
            render={({ field }) => (
              <CurrencyInput
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                className="w-full border border-gray-200 rounded-md pr-3 py-1.5 text-[13px] focus:outline-none focus:border-gray-400"
              />
            )}
          />
        </div>
        <div>
          <p className="text-[10px] text-gray-400 mb-1">Stok Minimum</p>
          <input
            type="number"
            min={0}
            className={inp}
            placeholder="5"
            {...register(`variants.${index}.stokMinimum`, { valueAsNumber: true, min: 0 })}
          />
        </div>
      </div>

      <VariantBarcodeFields
        control={control}
        register={register}
        setValue={setValue}
        getValues={getValues}
        variantIndex={index}
      />
      <VariantWholesaleFields
        control={control}
        register={register}
        variantIndex={index}
        unit={unit}
      />

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="flex items-center gap-1 text-[11px] font-medium"
          style={{ color: ERR }}
        >
          <Trash2 size={12} /> Hapus Varian
        </button>
      )}
    </div>
  );
}

const EMPTY_VARIANT = {
  name: "",
  sku: "",
  skuAuto: true,
  barcodes: [] as { code: string; isPrimary: boolean }[],
  hargaJual: 0,
  hargaBeli: 0,
  stokMinimum: 5,
  wholesalePrices: [] as { minQty: number; hargaJual: number }[],
};

interface ProductFormProps {
  initial?: Product;
  categories: Category[];
  uoms: Uom[];
  onSuccess: () => void;
  onCancel: () => void;
}

export function ProductForm({ initial, categories, uoms, onSuccess, onCancel }: ProductFormProps) {
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<ProductFormValues>({
    defaultValues: {
      name: "",
      categoryId: "",
      unit: "pcs",
      status: "active",
      deskripsi: "",
      hasVariants: false,
      variants: [{ ...EMPTY_VARIANT }],
      uomConversions: [],
    },
  });

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({ control, name: "variants" });

  const {
    fields: uomFields,
    append: appendUom,
    remove: removeUom,
  } = useFieldArray({ control, name: "uomConversions" });

  const hasVariants = useWatch({ control, name: "hasVariants" });
  const watchedUnit = useWatch({ control, name: "unit" });
  const watchedUomConversions = useWatch({ control, name: "uomConversions" });

  // Pre-fill when editing
  useEffect(() => {
    if (!initial) return;
    reset({
      name: initial.name,
      categoryId: initial.categoryId,
      unit: initial.unit,
      status: initial.status,
      deskripsi: initial.deskripsi ?? "",
      hasVariants: initial.variants.length > 1,
      variants: initial.variants.map((v) => ({
        name: v.name,
        sku: v.sku,
        skuAuto: false,
        barcodes: (v.barcodes ?? []).map((b) => ({ code: b.code, isPrimary: b.isPrimary })),
        hargaJual: v.hargaJual,
        hargaBeli: v.hargaBeli,
        stokMinimum: v.stokMinimum,
        wholesalePrices: (v.wholesalePrices ?? []).map((w) => ({
          minQty: w.minQty,
          hargaJual: w.hargaJual,
        })),
      })),
      uomConversions: (initial.uomConversions ?? []).map(
        ({ name, factor, hargaJual, hargaBeli }) => ({ name, factor, hargaJual, hargaBeli }),
      ),
    });
  }, [initial, reset]);

  const onSubmit = async (values: ProductFormValues) => {
    setSaving(true);
    setServerError(null);
    try {
      const category = categories.find((c) => c.id === values.categoryId);
      const baseUom = uoms.find((u) => u.name === values.unit);

      // Simpel → satu varian "Default"; bervarian → daftar varian apa adanya.
      const variantsSrc = values.hasVariants
        ? values.variants
        : [{ ...values.variants[0], name: "Default" }];

      const payload: ProductInput = {
        name: values.name,
        categoryId: values.categoryId,
        categoryName: category?.name ?? "",
        unit: values.unit,
        baseUomId: baseUom?.id ?? "",
        status: values.status,
        deskripsi: values.deskripsi,
        variants: variantsSrc.map((v, i) => {
          const barcodes = (v.barcodes ?? []).filter((b) => b.code.trim());
          // Pastikan tepat satu primary (default ke barcode pertama bila belum ada).
          if (barcodes.length > 0 && !barcodes.some((b) => b.isPrimary))
            barcodes[0].isPrimary = true;
          return {
            id: initial?.variants[i]?.id,
            name: v.name,
            // Auto → kirim kosong: BE yang generate SKU unik (atomik, anti-bentrok). Manual → kirim apa adanya.
            sku: v.skuAuto ? "" : v.sku.trim(),
            barcodes: barcodes.map((b) => ({ code: b.code.trim(), isPrimary: b.isPrimary })),
            hargaJual: Number(v.hargaJual),
            hargaBeli: Number(v.hargaBeli),
            stokMinimum: Number(v.stokMinimum),
            wholesalePrices: [...(v.wholesalePrices ?? [])]
              .sort((a, b) => Number(a.minQty) - Number(b.minQty))
              .map((w) => ({ minQty: Number(w.minQty), hargaJual: Number(w.hargaJual) })),
          };
        }),
        uomConversions: values.uomConversions.map((u) => ({
          name: u.name,
          factor: Number(u.factor),
          hargaJual: Number(u.hargaJual),
          hargaBeli: Number(u.hargaBeli),
        })),
      };
      if (initial) await updateProductAction(initial.id, payload);
      else await createProductAction(payload);
      onSuccess();
    } catch (e) {
      // Pesan dari server (mis. 409 "Kode SKU ... sudah dipakai.") bila ada.
      setServerError(
        e instanceof Error && e.message ? e.message : "Gagal menyimpan produk. Coba lagi.",
      );
    } finally {
      setSaving(false);
    }
  };

  const inp =
    "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";
  const lbl = "block text-[12px] font-medium text-gray-700 mb-1";
  const err = "text-[11px] mt-0.5";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {serverError && (
        <div
          className="px-4 py-3 rounded-lg text-[13px]"
          style={{ background: ERR_BG, color: ERR }}
        >
          {serverError}
        </div>
      )}

      {/* ─── Informasi Dasar ─── */}
      <div>
        <div className="text-[13px] font-medium text-gray-700 mb-3">Informasi Dasar</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={lbl}>
              Nama Produk <span style={{ color: ERR }}>*</span>
            </label>
            <input
              className={inp}
              placeholder="cth. Kopi Susu Gula Aren"
              {...register("name", { required: "Wajib diisi" })}
            />
            {errors.name && (
              <p className={err} style={{ color: ERR }}>
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label className={lbl}>
              Kategori <span style={{ color: ERR }}>*</span>
            </label>
            <Controller
              name="categoryId"
              control={control}
              rules={{ required: "Wajib dipilih" }}
              render={({ field }) => (
                <SearchableSelect
                  className="w-full"
                  value={field.value}
                  onChange={field.onChange}
                  options={[
                    { value: "", label: "-- Pilih Kategori --" },
                    ...categories.map((c) => ({ value: c.id, label: c.name })),
                  ]}
                />
              )}
            />
            {errors.categoryId && (
              <p className={err} style={{ color: ERR }}>
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <div>
            <label className={lbl}>
              Satuan Dasar <span style={{ color: ERR }}>*</span>
            </label>
            <Controller
              name="unit"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <SearchableSelect
                  className="w-full"
                  value={field.value}
                  onChange={field.onChange}
                  options={[
                    { value: "", label: "-- Pilih Satuan --" },
                    ...uoms.map((u) => ({ value: u.name, label: u.name })),
                  ]}
                />
              )}
            />
            <p className="text-[10px] text-gray-400 mt-0.5">
              Unit terkecil — stok disimpan dalam satuan ini
            </p>
          </div>

          <div>
            <label className={lbl}>Status</label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  className="w-full"
                  value={field.value}
                  onChange={field.onChange}
                  options={[
                    { value: "active", label: "Aktif" },
                    { value: "inactive", label: "Nonaktif" },
                  ]}
                />
              )}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={lbl}>Deskripsi</label>
            <textarea
              className={`${inp} resize-none`}
              rows={2}
              placeholder="Deskripsi singkat (opsional)"
              {...register("deskripsi")}
            />
          </div>
        </div>
      </div>

      {/* ─── Konversi Satuan (UOM Matrix) ─── */}
      <div>
        <div className="flex items-start justify-between mb-2">
          <div>
            <span className="text-[13px] font-medium text-gray-700">Konversi Satuan</span>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Satuan pembelian/penjualan lebih besar dari satuan dasar (berlaku semua varian).
              Contoh: 1 kardus = 24 {watchedUnit || "pcs"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => appendUom({ name: "", factor: 1, hargaJual: 0, hargaBeli: 0 })}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-md shrink-0"
            style={{ background: INFO_BG, color: INFO }}
          >
            <Plus size={12} /> Tambah Satuan
          </button>
        </div>

        <datalist id="uom-conversion-list">
          {uoms.map((u) => (
            <option key={u.id} value={u.name} />
          ))}
        </datalist>

        {uomFields.length > 0 ? (
          <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
            {uomFields.map((field, i) => {
              const factor = watchedUomConversions?.[i]?.factor ?? 1;
              return (
                <div key={field.id} className="px-3 py-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <label className="block text-[10px] uppercase tracking-wider text-gray-400 font-medium mb-1">
                        Nama Satuan
                      </label>
                      <input
                        list="uom-conversion-list"
                        className="w-full px-2 py-1.5 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
                        placeholder="cth. kardus"
                        {...register(`uomConversions.${i}.name`, { required: true })}
                      />
                    </div>
                    <div className="w-24 shrink-0">
                      <label className="block text-[10px] uppercase tracking-wider text-gray-400 font-medium mb-1">
                        Faktor&nbsp;ke&nbsp;{watchedUnit || "base"}
                      </label>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        className="w-full px-2 py-1.5 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
                        placeholder="1"
                        {...register(`uomConversions.${i}.factor`, { valueAsNumber: true, min: 1 })}
                      />
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        = {factor} {watchedUnit || "base"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeUom(i)}
                      className="flex items-center gap-1 px-2.5 py-1.5 mt-4 text-[11px] font-medium rounded-md hover:bg-red-50 shrink-0 border border-red-100"
                      style={{ color: ERR }}
                      aria-label="Hapus konversi satuan"
                    >
                      <Trash2 size={13} /> Hapus
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gray-400 font-medium mb-1">
                        Harga Jual
                      </label>
                      <Controller
                        name={`uomConversions.${i}.hargaJual`}
                        control={control}
                        render={({ field }) => (
                          <CurrencyInput
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            className="w-full border border-gray-200 rounded-md pr-2 py-1.5 text-[13px] focus:outline-none focus:border-gray-400"
                          />
                        )}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-gray-400 font-medium mb-1">
                        Harga Beli
                      </label>
                      <Controller
                        name={`uomConversions.${i}.hargaBeli`}
                        control={control}
                        render={({ field }) => (
                          <CurrencyInput
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            className="w-full border border-gray-200 rounded-md pr-2 py-1.5 text-[13px] focus:outline-none focus:border-gray-400"
                          />
                        )}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="border border-dashed border-gray-200 rounded-lg py-4 text-center text-[12px] text-gray-400">
            Belum ada konversi satuan &mdash; klik &ldquo;Tambah Satuan&rdquo; untuk menambahkan
          </div>
        )}
      </div>

      {/* ─── Harga, Stok & Varian ─── */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div>
            <span className="text-[13px] font-medium text-gray-700">Harga, Stok &amp; Varian</span>
            <span className="text-[11px] text-gray-400 ml-2">
              Aktifkan jika ada beberapa pilihan/ukuran
            </span>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-[11px] text-gray-500">Punya Varian</span>
            <div className="relative">
              <input type="checkbox" className="sr-only" {...register("hasVariants")} />
              <div
                className="w-9 h-5 rounded-full transition"
                style={{ background: hasVariants ? BRAND : COLORS.gray200 }}
              />
              <div
                className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
                style={{ transform: hasVariants ? "translateX(17px)" : "translateX(1px)" }}
              />
            </div>
          </label>
        </div>

        {!hasVariants ? (
          // Produk simpel → satu kartu "Default" (tanpa nama varian)
          <VariantCard
            control={control}
            register={register}
            setValue={setValue}
            getValues={getValues}
            index={0}
            unit={watchedUnit}
            showName={false}
          />
        ) : (
          <div className="space-y-2 border border-gray-100 rounded-lg p-3">
            {variantFields.map((field, i) => (
              <VariantCard
                key={field.id}
                control={control}
                register={register}
                setValue={setValue}
                getValues={getValues}
                index={i}
                unit={watchedUnit}
                showName
                onRemove={variantFields.length > 1 ? () => removeVariant(i) : undefined}
              />
            ))}
            <button
              type="button"
              onClick={() => appendVariant({ ...EMPTY_VARIANT })}
              className="flex items-center gap-1.5 text-[12px] font-medium mt-1"
              style={{ color: BRAND }}
            >
              <Plus size={13} /> Tambah Varian
            </button>
          </div>
        )}
      </div>

      {/* ─── Actions ─── */}
      <div className="flex items-center gap-3 pt-1 border-t border-gray-100">
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
          style={{ background: BRAND }}
        >
          {saving ? "Menyimpan..." : initial ? "Simpan Perubahan" : "Tambah Produk"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-[13px] text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          Batal
        </button>
      </div>
    </form>
  );
}
