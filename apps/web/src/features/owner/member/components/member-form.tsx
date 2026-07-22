"use client";

import { useState } from "react";
import { COLORS } from "@/shared/lib/theme";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { PhoneInput } from "@/shared/ui/phone-input";
import type { Member, MemberType } from "@kasirmu/types";
import type { MemberFormValues } from "@/features/owner/member/types";

interface Props {
  initial?: Member | null;
  memberTypes: MemberType[];
  onSubmit: (v: MemberFormValues) => Promise<void>;
  onClose: () => void;
}

export function MemberForm({ initial, memberTypes, onSubmit, onClose }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [memberTypeId, setMemberTypeId] = useState(
    initial?.memberTypeId ?? memberTypes[0]?.id ?? "",
  );
  const [status, setStatus] = useState<"active" | "inactive">(initial?.status ?? "active");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setErr("Nama member wajib diisi");
      return;
    }
    if (!phone.trim()) {
      setErr("Nomor telepon wajib diisi");
      return;
    }
    if (!memberTypeId) {
      setErr("Tipe member wajib dipilih");
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        memberTypeId,
        status,
      });
      onClose();
    } catch (ex) {
      setErr((ex as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-gray-400";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="block text-[12px] font-medium text-gray-700 mb-1">
            Nama Member <span className="text-red-500">*</span>
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama toko / perorangan"
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1">
            No. Telepon <span className="text-red-500">*</span>
          </label>
          <PhoneInput value={phone} onChange={setPhone} className={inputCls} />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Opsional"
            type="email"
            className={inputCls}
          />
        </div>

        <div className="col-span-2">
          <label className="block text-[12px] font-medium text-gray-700 mb-1">Alamat</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Opsional"
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1">
            Tipe Member <span className="text-red-500">*</span>
          </label>
          <SearchableSelect
            className="w-full"
            value={memberTypeId}
            onChange={setMemberTypeId}
            options={[
              { value: "", label: "-- Pilih tipe --" },
              ...memberTypes.map((t) => ({
                value: t.id,
                label: `${t.name}${t.canCredit ? " (kredit)" : ""}`,
              })),
            ]}
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1">Status</label>
          <SearchableSelect
            className="w-full"
            value={status}
            onChange={(v) => setStatus(v as "active" | "inactive")}
            options={[
              { value: "active", label: "Aktif" },
              { value: "inactive", label: "Tidak Aktif" },
            ]}
          />
        </div>
      </div>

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
          {saving ? "Menyimpan..." : initial ? "Simpan Perubahan" : "Tambah Member"}
        </button>
      </div>
    </form>
  );
}
