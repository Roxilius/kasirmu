"use client";

import { Download, Pencil, Plus, Trash2, X, Loader2 } from "lucide-react";
import { COLORS } from "@/shared/lib/theme";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pagination } from "@/shared/ui/pagination";
import { CurrencyInput } from "@/shared/ui/currency-input";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { fmtRp } from "@/shared/lib/format";
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS } from "@kasirmu/constants";
import type { Expense, ExpenseCategory } from "@kasirmu/types";
import type { ExpenseFormValues } from "@/features/owner/keuangan/types";

interface Props {
  data: Expense[];
  onCreate: (v: ExpenseFormValues) => Promise<void>;
  onUpdate: (id: string, v: Partial<ExpenseFormValues>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

type FilterCat = "semua" | ExpenseCategory;

// Daftar nilai enum = @kasirmu/constants (kontrak); warna = presentasi FE.
const CATEGORIES = EXPENSE_CATEGORIES;

const CAT_COLOR: Record<ExpenseCategory, string> = {
  sewa: COLORS.blue500,
  listrik_air: COLORS.amber500,
  gaji: COLORS.violet500,
  bahan_baku: COLORS.green500,
  marketing: COLORS.pink500,
  peralatan: COLORS.gray500,
  lainnya: COLORS.gray400,
};

function exportCsv(data: Expense[]) {
  const lines = data.map((e) =>
    [e.date, EXPENSE_CATEGORY_LABELS[e.category], e.description, e.amount, e.outletName ?? ""].join(
      ",",
    ),
  );
  const csv = ["Tanggal,Kategori,Keterangan,Jumlah,Outlet", ...lines].join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "pengeluaran.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function ExpenseModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: Expense;
  onClose: () => void;
  onSave: (v: ExpenseFormValues) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    defaultValues: initial
      ? {
          category: initial.category,
          description: initial.description,
          amount: initial.amount,
          date: initial.date,
          outletId: initial.outletId,
        }
      : { category: "sewa", date: new Date().toISOString().slice(0, 10), amount: 0 },
  });

  async function onSubmit(v: ExpenseFormValues) {
    setSaving(true);
    await onSave(v);
    setSaving(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15px] font-semibold text-gray-900">
            {initial ? "Edit Pengeluaran" : "Catat Pengeluaran"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-gray-100 text-gray-400"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-[12px] font-medium text-gray-700 mb-1">Kategori</label>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    className="w-full"
                    value={field.value}
                    onChange={field.onChange}
                    options={CATEGORIES.map((c) => ({
                      value: c,
                      label: EXPENSE_CATEGORY_LABELS[c],
                    }))}
                  />
                )}
              />
            </div>
            <div className="col-span-2">
              <label className="block text-[12px] font-medium text-gray-700 mb-1">Keterangan</label>
              <input
                {...register("description", { required: true })}
                placeholder="Deskripsi pengeluaran"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px]"
              />
              {errors.description && <p className="text-[11px] text-red-500 mt-0.5">Wajib diisi</p>}
            </div>
            <div>
              <label className="block text-[12px] font-medium text-gray-700 mb-1">
                Jumlah (Rp)
              </label>
              <Controller
                name="amount"
                control={control}
                rules={{ required: true, min: 1 }}
                render={({ field }) => (
                  <CurrencyInput
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    className="w-full border border-gray-200 rounded-lg pr-3 py-2 text-[13px]"
                  />
                )}
              />
              {errors.amount && <p className="text-[11px] text-red-500 mt-0.5">Wajib diisi</p>}
            </div>
            <div>
              <label className="block text-[12px] font-medium text-gray-700 mb-1">Tanggal</label>
              <input
                type="date"
                {...register("date", { required: true })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px]"
              />
              {errors.date && <p className="text-[11px] text-red-500 mt-0.5">Wajib diisi</p>}
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-[13px] border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-[13px] font-medium rounded-lg text-white bg-primary flex items-center gap-1.5 hover:opacity-90"
            >
              {saving && <Loader2 size={13} className="animate-spin" />}
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const PAGE_SIZE = 10;

export function TabExpense({ data, onCreate, onUpdate, onDelete }: Props) {
  const [catFilter, setCatFilter] = useState<FilterCat>("semua");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [page, setPage] = useState(1);

  const filtered = catFilter === "semua" ? data : data.filter((e) => e.category === catFilter);
  const paged = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );
  const total = filtered.reduce((s, e) => s + e.amount, 0);

  // Category summary for the current view
  const catSummary = CATEGORIES.map((c) => ({
    cat: c,
    total: data.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0),
  })).filter((c) => c.total > 0);

  return (
    <div className="space-y-5">
      {/* Category pills summary */}
      <div className="flex flex-wrap gap-2">
        {catSummary.map(({ cat, total: t }) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCatFilter(catFilter === cat ? "semua" : cat);
              setPage(1);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium border transition"
            style={
              catFilter === cat
                ? { background: CAT_COLOR[cat], color: "white", borderColor: CAT_COLOR[cat] }
                : { background: "white", color: CAT_COLOR[cat], borderColor: CAT_COLOR[cat] + "66" }
            }
          >
            <span>{EXPENSE_CATEGORY_LABELS[cat]}</span>
            <span className="opacity-80">{fmtRp(t)}</span>
          </button>
        ))}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[12px] text-gray-400">
            {catFilter === "semua" ? "Semua pengeluaran" : EXPENSE_CATEGORY_LABELS[catFilter]}
          </p>
          <p className="text-[18px] font-bold text-red-500">{fmtRp(total)}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => exportCsv(filtered)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-gray-200 rounded-md hover:bg-gray-50 text-gray-600"
          >
            <Download size={13} /> Export
          </button>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-lg text-white bg-primary hover:opacity-90"
          >
            <Plus size={13} /> Catat
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-4 py-3 text-gray-500 font-medium">Tanggal</th>
              <th className="text-left px-4 py-3 text-gray-500 font-medium">Keterangan</th>
              <th className="text-left px-4 py-3 text-gray-500 font-medium hidden sm:table-cell">
                Kategori
              </th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium">Jumlah</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-400">
                  Tidak ada pengeluaran
                </td>
              </tr>
            )}
            {paged.map((e) => (
              <tr key={e.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{e.date}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-800">{e.description}</p>
                  {e.outletName && (
                    <p className="text-[10px] text-gray-400 mt-0.5">{e.outletName}</p>
                  )}
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                    style={{
                      background: CAT_COLOR[e.category] + "22",
                      color: CAT_COLOR[e.category],
                    }}
                  >
                    {EXPENSE_CATEGORY_LABELS[e.category]}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-semibold text-red-500">
                  {fmtRp(e.amount)}
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(e)}
                      className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(e.id)}
                      className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination total={filtered.length} page={page} pageSize={PAGE_SIZE} onChange={setPage} />
      </div>

      {showForm && <ExpenseModal onClose={() => setShowForm(false)} onSave={(v) => onCreate(v)} />}
      {editing && (
        <ExpenseModal
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(v) => onUpdate(editing.id, v)}
        />
      )}
    </div>
  );
}
