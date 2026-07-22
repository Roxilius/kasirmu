"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { PhoneInput } from "@/shared/ui/phone-input";
import { createOutletAction, updateOutletAction } from "@/features/owner/outlet/actions";
import { BRAND, ERR, ERR_BG } from "@/shared/lib/theme";
import { OUTLET_STATUSES } from "@kasirmu/constants";
import type { Outlet } from "@kasirmu/types";
import type { OutletFormValues } from "@/features/owner/outlet/types";

interface OutletFormProps {
  initial?: Outlet;
  onSuccess: () => void;
  onCancel: () => void;
}

// Daftar nilai enum = @kasirmu/constants (kontrak); label = presentasi FE.
// `locked` dikecualikan: status sistem (mis. akibat downgrade), bukan pilihan owner.
const STATUS_LABEL: Record<Outlet["status"], string> = {
  open: "Buka",
  closed: "Tutup",
  maintenance: "Maintenance",
  locked: "Terkunci",
};
const STATUS_OPTIONS = OUTLET_STATUSES.filter((s) => s !== "locked").map((value) => ({
  value,
  label: STATUS_LABEL[value],
}));

export function OutletForm({ initial, onSuccess, onCancel }: OutletFormProps) {
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | undefined>(initial?.imageUrl);
  const fileRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<OutletFormValues>({
    defaultValues: initial
      ? {
          name: initial.name,
          address: initial.address,
          phone: initial.phone,
          openTime: initial.openTime,
          closeTime: initial.closeTime,
          imageUrl: initial.imageUrl ?? "",
          status: initial.status,
        }
      : {
          name: "",
          address: "",
          phone: "",
          openTime: "08:00",
          closeTime: "22:00",
          imageUrl: "",
          status: "open",
        },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setPreview(dataUrl);
      setValue("imageUrl", dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (values: OutletFormValues) => {
    setSaving(true);
    setServerError(null);
    try {
      if (initial) {
        await updateOutletAction(initial.id, values);
      } else {
        await createOutletAction(values);
      }
      onSuccess();
    } catch {
      setServerError("Gagal menyimpan outlet. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const inp =
    "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";
  const lbl = "block text-[12px] font-medium text-gray-700 mb-1";
  const errCls = "text-[11px] mt-0.5";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-[15px] font-medium text-gray-900">
            {initial ? "Edit Outlet" : "Tambah Outlet"}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
          {serverError && (
            <div
              className="px-4 py-3 rounded-lg text-[13px]"
              style={{ background: ERR_BG, color: ERR }}
            >
              {serverError}
            </div>
          )}

          {/* Foto Outlet */}
          <div>
            <label className={lbl}>Foto Outlet</label>
            <div className="flex items-center gap-3">
              <div
                className="w-16 h-16 rounded-lg border border-gray-200 flex items-center justify-center overflow-hidden bg-gray-50 shrink-0 cursor-pointer"
                onClick={() => fileRef.current?.click()}
              >
                {preview ? (
                  <Image
                    src={preview}
                    alt="preview"
                    width={64}
                    height={64}
                    className="w-full h-full object-cover"
                    unoptimized
                  />
                ) : (
                  <span className="text-[10px] text-gray-400 text-center px-1">
                    Klik untuk pilih foto
                  </span>
                )}
              </div>
              <div className="flex-1">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="px-3 py-1.5 text-[12px] border border-gray-200 rounded-md hover:bg-gray-50 text-gray-600"
                >
                  Pilih Gambar
                </button>
                {preview && (
                  <button
                    type="button"
                    onClick={() => {
                      setPreview(undefined);
                      setValue("imageUrl", "");
                    }}
                    className="ml-2 px-3 py-1.5 text-[12px] border border-gray-200 rounded-md hover:bg-gray-50 text-gray-500"
                  >
                    Hapus
                  </button>
                )}
                <p className="text-[10px] text-gray-400 mt-1">JPG, PNG, maks. 2 MB</p>
              </div>
            </div>
          </div>

          {/* Nama */}
          <div>
            <label className={lbl}>
              Nama Outlet <span style={{ color: ERR }}>*</span>
            </label>
            <input
              className={inp}
              placeholder="cth. Outlet Pusat - Menteng"
              {...register("name", { required: "Wajib diisi" })}
            />
            {errors.name && (
              <p className={errCls} style={{ color: ERR }}>
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Alamat */}
          <div>
            <label className={lbl}>
              Alamat <span style={{ color: ERR }}>*</span>
            </label>
            <textarea
              className={`${inp} resize-none`}
              rows={2}
              placeholder="Jl. Contoh No. 1, Kelurahan, Kota"
              {...register("address", { required: "Wajib diisi" })}
            />
            {errors.address && (
              <p className={errCls} style={{ color: ERR }}>
                {errors.address.message}
              </p>
            )}
          </div>

          {/* Telepon */}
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

          {/* Jam Operasional */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={lbl}>Jam Buka</label>
              <input type="time" className={inp} {...register("openTime")} />
            </div>
            <div>
              <label className={lbl}>Jam Tutup</label>
              <input type="time" className={inp} {...register("closeTime")} />
            </div>
          </div>

          {/* Status */}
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
                  options={STATUS_OPTIONS.map((s) => ({ value: s.value, label: s.label }))}
                />
              )}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-1 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
              style={{ background: BRAND }}
            >
              {saving ? "Menyimpan..." : initial ? "Simpan Perubahan" : "Tambah Outlet"}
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
