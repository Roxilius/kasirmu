"use client";

import { Eye, EyeOff, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { PhoneInput } from "@/shared/ui/phone-input";
import { createKasirAction, updateKasirAction } from "@/features/owner/kasir/actions";
import { COLORS, BRAND, ERR, ERR_BG } from "@/shared/lib/theme";
import { PASSWORD_MAX, validatePassword } from "@/shared/lib/password";
import { DEFAULT_KASIR_PERMISSIONS } from "@kasirmu/constants";
import type { KasirPermissions, Kasir, Outlet } from "@kasirmu/types";
import type { KasirFormValues } from "@/features/owner/kasir/types";

interface KasirFormProps {
  initial?: Kasir;
  outlets: Outlet[];
  onSuccess: () => void;
  onCancel: () => void;
}

// Key = flag kanonik KasirPermissions (object) — dipakai langsung, tanpa lapisan konversi.
const PERMISSIONS: { key: keyof KasirPermissions; label: string; desc: string }[] = [
  {
    key: "canCancel",
    label: "Batalkan Transaksi",
    desc: "Batalkan transaksi tanpa approval owner",
  },
  { key: "canDiscount", label: "Diskon Manual", desc: "Input nominal diskon bebas saat transaksi" },
  {
    key: "canViewShiftReport",
    label: "Lihat Laporan Shift",
    desc: "Akses ringkasan penjualan selama shift",
  },
  {
    key: "canViewCostPrice",
    label: "Lihat Harga Modal",
    desc: "Tampilkan harga beli / HPP produk",
  },
  {
    key: "canManageMembers",
    label: "Kelola Member",
    desc: "Tambah/ubah data member & tipe member",
  },
];

export function KasirForm({ initial, outlets, onSuccess, onCancel }: KasirFormProps) {
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<KasirFormValues>({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      outletIds: [],
      status: "active",
      permissions: { ...DEFAULT_KASIR_PERMISSIONS, canDiscount: true, canViewShiftReport: true },
    },
  });

  useEffect(() => {
    if (!initial) return;
    // Password tak di-prefill saat edit — kosong = tidak diubah (kredensial write-only).
    reset({
      name: initial.name,
      email: initial.email,
      phone: initial.phone,
      password: "",
      outletIds: initial.outletIds,
      status: initial.status,
      permissions: { ...initial.permissions }, // object dari BE, dipakai langsung
    });
  }, [initial, reset]);

  const outletIds = useWatch({ control, name: "outletIds" });
  const permissions = useWatch({ control, name: "permissions" });

  const toggleOutlet = (id: string) => {
    const current: string[] = outletIds ?? [];
    if (current.includes(id))
      setValue(
        "outletIds",
        current.filter((x) => x !== id),
      );
    else setValue("outletIds", [...current, id]);
  };

  const togglePermission = (key: keyof KasirPermissions) => {
    const current = permissions ?? DEFAULT_KASIR_PERMISSIONS;
    setValue("permissions", { ...current, [key]: !current[key] });
  };

  const onSubmit = async (values: KasirFormValues) => {
    setSaving(true);
    setServerError(null);
    try {
      if (initial) {
        // Password kosong saat edit = tidak diubah → jangan kirim.
        const { password, ...rest } = values;
        const patch = password ? values : rest;
        await updateKasirAction(initial.id, patch);
      } else {
        await createKasirAction(values);
      }
      onSuccess();
    } catch {
      setServerError("Gagal menyimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const inp =
    "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";
  const lbl = "block text-[12px] font-medium text-gray-700 mb-1";
  const errCls = "text-[11px] mt-0.5";

  const activeOutlets = outlets.filter((o) => o.status !== "locked");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-[15px] font-medium text-gray-900">
            {initial ? "Edit Kasir" : "Tambah Kasir"}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-5">
          {serverError && (
            <div
              className="px-4 py-3 rounded-lg text-[13px]"
              style={{ background: ERR_BG, color: ERR }}
            >
              {serverError}
            </div>
          )}

          {/* ── Seksi 1: Info Dasar ── */}
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400 mb-3">
              Info Dasar
            </p>
            <div className="space-y-3">
              <div>
                <label className={lbl}>
                  Nama Lengkap <span style={{ color: ERR }}>*</span>
                </label>
                <input
                  className={inp}
                  placeholder="cth. Ahmad Fauzi"
                  {...register("name", { required: "Wajib diisi" })}
                />
                {errors.name && (
                  <p className={errCls} style={{ color: ERR }}>
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className={lbl}>
                  Email <span style={{ color: ERR }}>*</span>
                </label>
                <input
                  type="email"
                  className={inp}
                  placeholder="kasir@email.com"
                  {...register("email", { required: "Wajib diisi" })}
                />
                {errors.email && (
                  <p className={errCls} style={{ color: ERR }}>
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className={lbl}>Nomor Telepon</label>
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <PhoneInput
                      className={inp}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
              </div>

              <div>
                <label className={lbl}>
                  Password{" "}
                  {initial ? (
                    <span className="text-gray-400 font-normal">(kosongkan jika tidak diubah)</span>
                  ) : (
                    <span style={{ color: ERR }}>*</span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    maxLength={PASSWORD_MAX}
                    className={`${inp} pr-10`}
                    placeholder={
                      initial
                        ? "Password baru"
                        : "Min. 8 karakter, ada huruf besar/kecil, angka, simbol"
                    }
                    {...register("password", {
                      required: initial ? false : "Wajib diisi",
                      validate: (v) => {
                        // Edit: kosong = tidak diubah → lewati validasi.
                        if (initial && !v) return true;
                        return validatePassword(v) ?? true;
                      },
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {errors.password && (
                  <p className={errCls} style={{ color: ERR }}>
                    {errors.password.message}
                  </p>
                )}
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
            </div>
          </div>

          {/* ── Seksi 2: Outlet Assignment ── */}
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400 mb-3">
              Assign Outlet
            </p>
            {activeOutlets.length === 0 ? (
              <p className="text-[12px] text-gray-400">Belum ada outlet aktif.</p>
            ) : (
              <div className="space-y-2">
                {activeOutlets.map((outlet) => {
                  const checked = (outletIds ?? []).includes(outlet.id);
                  return (
                    <label
                      key={outlet.id}
                      className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition"
                      style={{
                        borderColor: checked ? COLORS.brand : COLORS.gray200,
                        background: checked ? COLORS.brandBg : undefined,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleOutlet(outlet.id)}
                        className="accent-primary"
                      />
                      <div>
                        <p className="text-[13px] font-medium text-gray-800">{outlet.name}</p>
                        <p className="text-[11px] text-gray-400">{outlet.address}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
            <p className="text-[11px] text-gray-400 mt-1.5">
              Kasir bisa login dan bertransaksi di outlet yang dipilih.
            </p>
          </div>

          {/* ── Seksi 3: Permission ── */}
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400 mb-3">
              Permission
            </p>
            <div className="space-y-2">
              {PERMISSIONS.map(({ key, label, desc }) => {
                const checked = permissions?.[key] ?? false;
                return (
                  <label
                    key={key}
                    className="flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition"
                    style={{
                      borderColor: checked ? COLORS.brand : COLORS.gray200,
                      background: checked ? COLORS.brandBg : undefined,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePermission(key)}
                      className="accent-primary mt-0.5"
                    />
                    <div>
                      <p className="text-[13px] font-medium text-gray-800">{label}</p>
                      <p className="text-[11px] text-gray-400">{desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-1 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
              style={{ background: BRAND }}
            >
              {saving ? "Menyimpan..." : initial ? "Simpan Perubahan" : "Tambah Kasir"}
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
