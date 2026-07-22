"use client";

import { ArrowLeft, Eye, EyeOff, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { BUSINESS_TYPES, BUSINESS_TYPE_LABELS } from "@kasirmu/constants";
import { fetchPublicPaketsAction, registerAction } from "@/features/auth/actions";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { PhoneInput } from "@/shared/ui/phone-input";
import { BRAND, BRAND_DARK, BRAND_LIGHT, ERR, ERR_BG, INFO, INFO_BG } from "@/shared/lib/theme";
import type { RegisterInput } from "@/features/auth/types";

/** `isMock` dari server page (`!process.env.API_BASE_URL`) — catatan demo hanya di mode mock BFF. */
export function RegisterForm({ isMock = false }: Readonly<{ isMock?: boolean }>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paketSlug = searchParams.get("paket");

  const [paketName, setPaketName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<RegisterInput>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      business: "",
      biz_type: BUSINESS_TYPES[0],
      city: "",
    },
  });

  useEffect(() => {
    if (!paketSlug) return;
    let cancelled = false;
    fetchPublicPaketsAction()
      .then((pakets) => {
        if (cancelled) return;
        const match = pakets.find((p) => p.tier === paketSlug);
        if (match) setPaketName(match.name);
      })
      .catch(() => {
        /* abaikan — banner cuma cosmetic */
      });
    return () => {
      cancelled = true;
    };
  }, [paketSlug]);

  const onSubmit = async (values: RegisterInput) => {
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await registerAction(values);
      if (!res.ok) {
        if (res.fieldErrors) {
          for (const key of Object.keys(res.fieldErrors)) {
            if (res.fieldErrors[key]) {
              setError(key as keyof RegisterInput, { message: res.fieldErrors[key] });
            }
          }
        } else {
          setServerError(res.error || "Gagal mendaftar.");
        }
        return;
      }
      router.push("/owner/dashboard");
      router.refresh();
    } catch {
      setServerError("Tidak dapat terhubung. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const inp =
    "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";
  const lbl = "block text-[12px] font-medium text-gray-700 mb-1";
  const errStyle = { color: ERR };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-[12.5px] text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft size={14} /> Kembali ke beranda
      </Link>

      <div className="flex flex-col items-center text-center">
        <span
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ background: BRAND }}
        >
          <ShieldCheck size={20} className="text-white" />
        </span>
        <h1 className="mt-3 text-[18px] font-semibold text-gray-900">Daftar akun KasirMu</h1>
        <p className="mt-1 text-[12.5px] text-gray-500">Gratis 14 hari. Tanpa kartu kredit.</p>
      </div>

      {paketName && (
        <div
          className="rounded-md px-3 py-2 text-[12.5px]"
          style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
        >
          Anda akan didaftarkan ke paket <strong>{paketName}</strong>.
        </div>
      )}

      {serverError && (
        <div
          className="px-3 py-2 rounded-md text-[12.5px]"
          style={{ background: ERR_BG, color: ERR }}
        >
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={lbl}>Nama Lengkap</label>
          <input
            className={inp}
            placeholder="Nama Anda"
            autoComplete="name"
            {...register("name", { required: "Wajib diisi" })}
          />
          {errors.name && (
            <p className="text-[11px] mt-0.5" style={errStyle}>
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label className={lbl}>Email</label>
          <input
            type="email"
            className={inp}
            placeholder="anda@email.com"
            autoComplete="email"
            {...register("email", { required: "Wajib diisi" })}
          />
          {errors.email && (
            <p className="text-[11px] mt-0.5" style={errStyle}>
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label className={lbl}>No. HP / WhatsApp</label>
          <Controller
            name="phone"
            control={control}
            rules={{ required: "Wajib diisi" }}
            render={({ field }) => (
              <PhoneInput
                className={inp}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          {errors.phone && (
            <p className="text-[11px] mt-0.5" style={errStyle}>
              {errors.phone.message}
            </p>
          )}
        </div>

        <div>
          <label className={lbl}>Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className={`${inp} pr-9`}
              placeholder="Min. 6 karakter"
              autoComplete="new-password"
              {...register("password", {
                required: "Wajib diisi",
                minLength: { value: 6, message: "Min. 6 karakter" },
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              aria-label={showPassword ? "Sembunyikan" : "Tampilkan"}
            >
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-[11px] mt-0.5" style={errStyle}>
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label className={lbl}>Nama Usaha</label>
          <input
            className={inp}
            placeholder="cth. Warung Barokah"
            {...register("business", { required: "Wajib diisi" })}
          />
          {errors.business && (
            <p className="text-[11px] mt-0.5" style={errStyle}>
              {errors.business.message}
            </p>
          )}
        </div>

        <div>
          <label className={lbl}>Jenis Usaha</label>
          <Controller
            name="biz_type"
            control={control}
            rules={{ required: "Wajib diisi" }}
            render={({ field }) => (
              <SearchableSelect
                className="w-full"
                value={field.value}
                onChange={field.onChange}
                options={BUSINESS_TYPES.map((t) => ({ value: t, label: BUSINESS_TYPE_LABELS[t] }))}
              />
            )}
          />
          {errors.biz_type && (
            <p className="text-[11px] mt-0.5" style={errStyle}>
              {errors.biz_type.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className={lbl}>Kota</label>
          <input
            className={inp}
            placeholder="cth. Jakarta"
            autoComplete="address-level2"
            {...register("city", { required: "Wajib diisi" })}
          />
          {errors.city && (
            <p className="text-[11px] mt-0.5" style={errStyle}>
              {errors.city.message}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full px-4 py-2.5 text-[13px] font-medium text-white rounded-md disabled:opacity-60"
        style={{ background: BRAND }}
      >
        {submitting ? "Memproses..." : "Daftar Akun"}
      </button>

      <p className="text-center text-[12.5px] text-gray-500">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-medium" style={{ color: BRAND }}>
          Masuk di sini
        </Link>
      </p>

      {isMock ? (
        <div
          className="mt-2 rounded-md px-3 py-2 text-[11px]"
          style={{ background: INFO_BG, color: INFO }}
        >
          Data Anda hanya disimpan di memori server untuk demo. Restart server = data hilang.
        </div>
      ) : null}
    </form>
  );
}
