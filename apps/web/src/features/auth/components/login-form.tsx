"use client";

import { ArrowLeft, Eye, EyeOff, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { loginAction } from "@/features/auth/actions";
import { BRAND, ERR, ERR_BG } from "@/shared/lib/theme";
import type { LoginInput } from "@/features/auth/types";

/** `isMock` dari server page (`!process.env.API_BASE_URL`) — blok demo hanya di mode mock BFF. */
export function LoginForm({ isMock = false }: Readonly<{ isMock?: boolean }>) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ defaultValues: { email: "", password: "" } });

  const onSubmit = async (values: LoginInput) => {
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await loginAction(values);
      if (!res.ok) {
        setServerError(res.error);
        return;
      }
      router.push(res.role === "SUPER_ADMIN" ? "/admin" : "/owner/dashboard");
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
        <h1 className="mt-3 text-[18px] font-semibold text-gray-900">Masuk ke KasirMu</h1>
        <p className="mt-1 text-[12.5px] text-gray-500">Gunakan email & password akun Anda.</p>
      </div>

      {serverError && (
        <div
          className="px-3 py-2 rounded-md text-[12.5px]"
          style={{ background: ERR_BG, color: ERR }}
        >
          {serverError}
        </div>
      )}

      <div>
        <label className={lbl}>Email</label>
        <input
          type="email"
          autoComplete="email"
          className={inp}
          placeholder="anda@email.com"
          {...register("email", { required: "Wajib diisi" })}
        />
        {errors.email && (
          <p className="text-[11px] mt-0.5" style={{ color: ERR }}>
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label className={lbl}>Password</label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className={`${inp} pr-9`}
            placeholder="••••••••"
            {...register("password", { required: "Wajib diisi" })}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
          >
            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
        {errors.password && (
          <p className="text-[11px] mt-0.5" style={{ color: ERR }}>
            {errors.password.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full px-4 py-2.5 text-[13px] font-medium text-white rounded-md disabled:opacity-60"
        style={{ background: BRAND }}
      >
        {submitting ? "Memproses..." : "Masuk"}
      </button>

      <p className="text-center text-[12.5px] text-gray-500">
        Belum punya akun?{" "}
        <Link href="/register" className="font-medium" style={{ color: BRAND }}>
          Daftar di sini
        </Link>
      </p>

      {isMock ? (
        <div className="mt-2 rounded-md border border-dashed border-gray-200 px-3 py-2 text-[11px] text-gray-500">
          <div className="font-medium text-gray-600">Demo credentials:</div>
          <div>Owner: owner@kasirmu.id / owner123</div>
          <div>Super Admin: admin@kasirmu.id / admin123</div>
        </div>
      ) : null}
    </form>
  );
}
