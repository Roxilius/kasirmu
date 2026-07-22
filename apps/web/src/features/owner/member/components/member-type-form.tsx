"use client";

import { useState } from "react";
import { COLORS } from "@/shared/lib/theme";
import type { MemberType } from "@kasirmu/types";
import type { MemberTypeFormValues } from "@/features/owner/member/types";

interface Props {
  initial?: MemberType | null;
  onSubmit: (v: MemberTypeFormValues) => Promise<void>;
  onClose: () => void;
}

export function MemberTypeForm({ initial, onSubmit, onClose }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [canCredit, setCanCredit] = useState(initial?.canCredit ?? false);
  const [tenorDays, setTenorDays] = useState(initial?.tenorDays?.toString() ?? "0");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setErr("Nama tipe member wajib diisi");
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        canCredit,
        tenorDays: parseInt(tenorDays) || 0,
        description: description.trim() || undefined,
      });
      onClose();
    } catch (ex) {
      setErr((ex as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-[12px] font-medium text-gray-700 mb-1">
          Nama Tipe Member <span className="text-red-500">*</span>
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="cth. Grosir Utama"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-gray-400"
        />
      </div>

      <div>
        <label className="block text-[12px] font-medium text-gray-700 mb-1">Deskripsi</label>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Opsional"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-gray-400"
        />
      </div>

      <label className="flex items-center gap-3 cursor-pointer">
        <div className="relative">
          <input
            type="checkbox"
            checked={canCredit}
            onChange={(e) => setCanCredit(e.target.checked)}
            className="sr-only"
          />
          <div
            className="w-10 h-5 rounded-full transition-colors"
            style={{ background: canCredit ? COLORS.brand : COLORS.gray300 }}
          >
            <div
              className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
              style={{ transform: canCredit ? "translateX(20px)" : "translateX(0)" }}
            />
          </div>
        </div>
        <div>
          <div className="text-[13px] font-medium text-gray-800">Boleh Kredit / Utang</div>
          <div className="text-[11px] text-gray-500">
            Member tipe ini diizinkan berbelanja dengan kredit
          </div>
        </div>
      </label>

      {canCredit && (
        <div className="pt-2 pl-[52px]">
          <label className="block text-[12px] font-medium text-gray-700 mb-1">
            Tenor Kredit (Hari) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={tenorDays}
            onChange={(e) => setTenorDays(e.target.value)}
            placeholder="0"
            min="0"
            className="w-full sm:w-1/2 border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-gray-400"
          />
        </div>
      )}

      {err && <p className="text-[12px] text-red-500">{err}</p>}

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-4 py-2 text-[13px] border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={saving}
          className="flex-1 px-4 py-2 text-[13px] rounded-lg text-white font-medium transition disabled:opacity-60"
          style={{ background: COLORS.brand }}
        >
          {saving ? "Menyimpan..." : initial ? "Simpan Perubahan" : "Tambah Tipe"}
        </button>
      </div>
    </form>
  );
}
