"use client";

import { Download, Pencil, Plus, Trash2, X, Loader2 } from "lucide-react";
import { useState } from "react";
import { Pagination } from "@/shared/ui/pagination";

const PAGE_SIZE = 10;
import { Controller, useForm } from "react-hook-form";
import { CurrencyInput } from "@/shared/ui/currency-input";
import { fmtRp } from "@/shared/lib/format";
import type { OtherIncome } from "@kasirmu/types";
import type { OtherIncomeFormValues } from "@/features/owner/keuangan/types";

interface Props {
  data: OtherIncome[];
  onCreate: (v: OtherIncomeFormValues) => Promise<void>;
  onUpdate: (id: string, v: Partial<OtherIncomeFormValues>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function exportCsv(data: OtherIncome[]) {
  const lines = data.map((i) => [i.date, i.source, i.description, i.amount].join(","));
  const csv = ["Tanggal,Sumber,Keterangan,Jumlah", ...lines].join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "pendapatan_lain.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function IncomeModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: OtherIncome;
  onClose: () => void;
  onSave: (v: OtherIncomeFormValues) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OtherIncomeFormValues>({
    defaultValues: initial
      ? {
          source: initial.source,
          description: initial.description,
          amount: initial.amount,
          date: initial.date,
        }
      : { date: new Date().toISOString().slice(0, 10), amount: 0 },
  });

  async function onSubmit(v: OtherIncomeFormValues) {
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
            {initial ? "Edit Pendapatan Lain" : "Catat Pendapatan Lain"}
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
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">
              Sumber Pendapatan
            </label>
            <input
              {...register("source", { required: true })}
              placeholder="e.g. Sewa tempat, Catering, Bunga tabungan"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px]"
            />
            {errors.source && <p className="text-[11px] text-red-500 mt-0.5">Wajib diisi</p>}
          </div>
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">Keterangan</label>
            <input
              {...register("description", { required: true })}
              placeholder="Deskripsi singkat"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px]"
            />
            {errors.description && <p className="text-[11px] text-red-500 mt-0.5">Wajib diisi</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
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

export function TabIncome({ data, onCreate, onUpdate, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<OtherIncome | null>(null);
  const [page, setPage] = useState(1);

  const total = data.reduce((s, i) => s + i.amount, 0);
  const paged = data.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[12px] text-gray-400">Total Pendapatan Lain</p>
          <p className="text-[18px] font-bold text-emerald-600">{fmtRp(total)}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => exportCsv(data)}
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
              <th className="text-left px-4 py-3 text-gray-500 font-medium">Sumber</th>
              <th className="text-left px-4 py-3 text-gray-500 font-medium hidden md:table-cell">
                Keterangan
              </th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium">Jumlah</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-400">
                  Belum ada pendapatan lain
                </td>
              </tr>
            )}
            {paged.map((i) => (
              <tr key={i.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{i.date}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{i.source}</td>
                <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{i.description}</td>
                <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                  {fmtRp(i.amount)}
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(i)}
                      className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(i.id)}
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
        <Pagination total={data.length} page={page} pageSize={PAGE_SIZE} onChange={setPage} />
      </div>

      {showForm && <IncomeModal onClose={() => setShowForm(false)} onSave={(v) => onCreate(v)} />}
      {editing && (
        <IncomeModal
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(v) => onUpdate(editing.id, v)}
        />
      )}
    </div>
  );
}
