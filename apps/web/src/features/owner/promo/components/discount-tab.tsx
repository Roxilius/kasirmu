"use client";

import { Plus, Search, Tag, Trash2, X } from "lucide-react";
import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { CurrencyInput } from "@/shared/ui/currency-input";
import { Pagination } from "@/shared/ui/pagination";
import { COLORS, BRAND, BRAND_LIGHT, ERR } from "@/shared/lib/theme";
import type { PageResponse } from "@/shared/api/response";
import type { DiscountConfig, DiscountFormValues } from "../types";

function DiscountForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: DiscountConfig;
  onSave: (values: DiscountFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<DiscountFormValues>({
    defaultValues: initial ?? {
      name: "",
      type: "percentage",
      value: 10,
      minPurchase: 0,
      isActive: true,
    },
  });

  const type = useWatch({ control, name: "type" });

  const onSubmit = async (values: DiscountFormValues) => {
    setSaving(true);
    try {
      await onSave(values);
    } finally {
      setSaving(false);
    }
  };

  const inp =
    "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";
  const lbl = "block text-[12px] font-medium text-gray-700 mb-1";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15px] font-medium text-gray-900">
            {initial ? "Edit Diskon" : "Tambah Diskon"}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div>
            <label className={lbl}>
              Nama Promo <span style={{ color: ERR }}>*</span>
            </label>
            <input
              className={inp}
              placeholder="cth. Diskon Member"
              {...register("name", { required: "Wajib diisi" })}
            />
            {errors.name && (
              <p className="text-[11px] mt-0.5" style={{ color: ERR }}>
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={lbl}>Tipe</label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    className="w-full"
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      { value: "percentage", label: "Persentase (%)" },
                      { value: "fixed", label: "Nominal Tetap (Rp)" },
                    ]}
                  />
                )}
              />
            </div>
            <div>
              <label className={lbl}>
                {type === "percentage" ? "Nilai (%)" : "Nilai (Rp)"}{" "}
                <span style={{ color: ERR }}>*</span>
              </label>
              <Controller
                name="value"
                control={control}
                rules={{
                  required: "Wajib diisi",
                  min: { value: 1, message: "Min 1" },
                  ...(type === "percentage" ? { max: { value: 100, message: "Maks 100" } } : {}),
                }}
                render={({ field }) =>
                  type === "percentage" ? (
                    <input
                      type="number"
                      min={1}
                      max={100}
                      className={inp}
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  ) : (
                    <CurrencyInput
                      value={Number(field.value) || 0}
                      onChange={field.onChange}
                      className={inp}
                    />
                  )
                }
              />
              {errors.value && (
                <p className="text-[11px] mt-0.5" style={{ color: ERR }}>
                  {errors.value.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className={lbl}>Min. Pembelian (Rp)</label>
            <Controller
              name="minPurchase"
              control={control}
              rules={{ min: 0 }}
              render={({ field }) => (
                <CurrencyInput
                  value={Number(field.value) || 0}
                  onChange={field.onChange}
                  className={inp}
                />
              )}
            />
            <p className="text-[11px] text-gray-400 mt-0.5">Isi 0 jika tidak ada minimum</p>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="accent-primary" {...register("isActive")} />
            <span className="text-[13px] text-gray-700">Aktifkan diskon ini</span>
          </label>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
              style={{ background: BRAND }}
            >
              {saving ? "Menyimpan..." : initial ? "Simpan" : "Tambah"}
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
      </div>
    </div>
  );
}

export function DiscountTab({
  data,
  onCreate,
  onUpdate,
  onDelete,
}: {
  data: PageResponse<DiscountConfig>;
  onCreate: (values: DiscountFormValues) => Promise<void>;
  onUpdate: (id: string, values: Partial<DiscountConfig>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  const discounts = data.content;
  const meta = data.metadata;

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<DiscountConfig | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState(params.get("q") ?? "");

  const pushParams = (mutate: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(params.toString());
    mutate(next);
    startTransition(() => {
      router.push(`${pathname}?${next}`);
    });
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    pushParams((next) => {
      const q = search.trim();
      if (q) next.set("q", q);
      else next.delete("q");
      next.delete("page");
    });
  };

  const goPage = (p1: number) => pushParams((next) => next.set("page", String(p1 - 1)));

  const handleSave = async (values: DiscountFormValues) => {
    if (editTarget) await onUpdate(editTarget.id, values);
    else await onCreate(values);
    setFormOpen(false);
    setEditTarget(undefined);
  };

  return (
    <div className="max-w-lg">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[13px] text-gray-500">
          Diskon ini bisa dipilih kasir saat proses transaksi.
        </p>
        <button
          type="button"
          onClick={() => {
            setEditTarget(undefined);
            setFormOpen(true);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-white rounded-lg"
          style={{ background: BRAND }}
        >
          <Plus size={14} /> Tambah
        </button>
      </div>

      <form onSubmit={submitSearch} className="relative mb-3">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama promo…"
          className="w-full pl-9 pr-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
        />
      </form>

      {discounts.length === 0 ? (
        <div className="border-2 border-dashed border-gray-200 rounded-xl py-12 text-center">
          <Tag size={28} className="mx-auto text-gray-300 mb-2" />
          <p className="text-[13px] text-gray-500">Belum ada diskon</p>
        </div>
      ) : (
        <div className="space-y-2">
          {discounts.map((disc) => (
            <div
              key={disc.id}
              className="flex items-center gap-3 p-3 border rounded-xl bg-white"
              style={{ borderColor: disc.isActive ? COLORS.mint : COLORS.gray200 }}
            >
              <button
                type="button"
                onClick={() => onUpdate(disc.id, { isActive: !disc.isActive })}
                className="w-9 h-5 rounded-full transition-colors shrink-0 relative"
                style={{ background: disc.isActive ? BRAND : COLORS.gray300 }}
              >
                <span
                  className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
                  style={{ left: disc.isActive ? "calc(100% - 18px)" : "2px" }}
                />
              </button>

              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-gray-900">{disc.name}</p>
                <p className="text-[11px] text-gray-400">
                  {disc.type === "percentage"
                    ? `${disc.value}%`
                    : `Rp ${disc.value.toLocaleString("id-ID")}`}
                  {disc.minPurchase > 0 && ` · min. Rp ${disc.minPurchase.toLocaleString("id-ID")}`}
                </p>
              </div>

              <span
                className="text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0"
                style={
                  disc.isActive
                    ? { background: BRAND_LIGHT, color: COLORS.brandDark }
                    : { background: COLORS.gray100, color: COLORS.gray500 }
                }
              >
                {disc.isActive ? "Aktif" : "Nonaktif"}
              </span>

              <button
                type="button"
                onClick={() => {
                  setEditTarget(disc);
                  setFormOpen(true);
                }}
                className="text-[12px] text-gray-400 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(disc.id)}
                className="p-1.5 rounded hover:bg-red-50 text-gray-300 hover:text-red-400"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {meta.totalElements > 0 && (
        <Pagination
          total={meta.totalElements}
          page={meta.page + 1}
          pageSize={meta.size}
          onChange={goPage}
        />
      )}

      {formOpen && (
        <DiscountForm
          initial={editTarget}
          onSave={handleSave}
          onCancel={() => {
            setFormOpen(false);
            setEditTarget(undefined);
          }}
        />
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-5">
            <h3 className="text-[15px] font-medium text-gray-900 mb-2">Hapus Diskon?</h3>
            <p className="text-[13px] text-gray-500 mb-5">Diskon ini tidak bisa digunakan lagi.</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={async () => {
                  await onDelete(deleteId);
                  setDeleteId(null);
                }}
                className="px-4 py-2 text-[13px] font-medium text-white rounded-lg"
                style={{ background: ERR }}
              >
                Hapus
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 text-[13px] text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
