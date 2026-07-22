"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { COLORS, BRAND, ERR } from "@/shared/lib/theme";
import { PhoneInput } from "@/shared/ui/phone-input";
import type { BusinessSettings } from "@kasirmu/types";

export function ProfileTab({
  business,
  onSave,
}: {
  business: BusinessSettings;
  onSave: (profile: Partial<BusinessSettings>) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [preview, setPreview] = useState<string | undefined>(business.logoUrl);
  const fileRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<Partial<BusinessSettings>>({ defaultValues: business });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const url = ev.target?.result as string;
      setPreview(url);
      setValue("logoUrl", url);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (values: Partial<BusinessSettings>) => {
    setSaving(true);
    try {
      await onSave(values);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const inp =
    "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";
  const lbl = "block text-[12px] font-medium text-gray-700 mb-1";
  const errCls = "text-[11px] mt-0.5";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-lg space-y-5">
      {/* Logo */}
      <div>
        <label className={lbl}>Logo Bisnis</label>
        <div className="flex items-center gap-3">
          <div
            className="w-16 h-16 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0 cursor-pointer"
            onClick={() => fileRef.current?.click()}
          >
            {preview ? (
              <Image
                src={preview}
                alt="logo"
                width={64}
                height={64}
                className="w-full h-full object-cover"
                unoptimized
              />
            ) : (
              <span className="text-[10px] text-gray-400 text-center px-1">Klik pilih logo</span>
            )}
          </div>
          <div>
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
                  setValue("logoUrl", "");
                }}
                className="ml-2 px-3 py-1.5 text-[12px] border border-gray-200 rounded-md hover:bg-gray-50 text-gray-500"
              >
                Hapus
              </button>
            )}
            <p className="text-[10px] text-gray-400 mt-1">PNG, JPG, maks. 2 MB</p>
          </div>
        </div>
      </div>

      {/* Nama Bisnis */}
      <div>
        <label className={lbl}>
          Nama Bisnis <span style={{ color: ERR }}>*</span>
        </label>
        <input className={inp} {...register("businessName", { required: "Wajib diisi" })} />
        {errors.businessName && (
          <p className={errCls} style={{ color: ERR }}>
            {errors.businessName.message}
          </p>
        )}
      </div>

      {/* Nama Pemilik */}
      <div>
        <label className={lbl}>
          Nama Pemilik <span style={{ color: ERR }}>*</span>
        </label>
        <input className={inp} {...register("ownerName", { required: "Wajib diisi" })} />
        {errors.ownerName && (
          <p className={errCls} style={{ color: ERR }}>
            {errors.ownerName.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label className={lbl}>
          Email <span style={{ color: ERR }}>*</span>
        </label>
        <input type="email" className={inp} {...register("email", { required: "Wajib diisi" })} />
        {errors.email && (
          <p className={errCls} style={{ color: ERR }}>
            {errors.email.message}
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

      {/* Alamat */}
      <div>
        <label className={lbl}>Alamat Bisnis</label>
        <textarea className={`${inp} resize-none`} rows={2} {...register("address")} />
      </div>

      {/* NPWP */}
      <div>
        <label className={lbl}>NPWP</label>
        <input className={inp} placeholder="cth. 12.345.678.9-012.345" {...register("npwp")} />
        <p className="text-[11px] text-gray-400 mt-0.5">
          Digunakan untuk faktur pajak jika PPN aktif
        </p>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="flex items-center gap-2 px-5 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
        style={{ background: saved ? COLORS.green600 : BRAND }}
      >
        {saving ? "Menyimpan..." : saved ? "✓ Tersimpan" : "Simpan Profil"}
      </button>
    </form>
  );
}
