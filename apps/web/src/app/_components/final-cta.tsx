import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { BRAND, BRAND_DARK } from "@/shared/lib/theme";

export function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
      <div
        className="relative overflow-hidden rounded-2xl px-8 py-12 text-center sm:px-12 sm:py-16"
        style={{
          background: `linear-gradient(135deg, ${BRAND} 0%, ${BRAND_DARK} 100%)`,
        }}
      >
        <div
          aria-hidden
          className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_25%_25%,rgba(255,255,255,0.15)_0%,transparent_45%),radial-gradient(circle_at_75%_75%,rgba(255,255,255,0.1)_0%,transparent_45%)]"
        />
        <h2 className="relative text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Siap modernisasi bisnis Anda?
        </h2>
        <p className="relative mt-4 text-[15px] leading-relaxed text-white/85">
          Mulai gratis 14 hari. Tanpa kartu kredit. Aktif dalam 5 menit.
        </p>
        <div className="relative mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-white px-6 text-[14px] font-semibold shadow-sm transition hover:bg-white/90"
            style={{ color: BRAND_DARK }}
          >
            Coba Gratis Sekarang
            <ArrowRight size={15} />
          </Link>
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center rounded-md border border-white/30 px-6 text-[14px] font-medium text-white hover:bg-white/10"
          >
            Saya Sudah Punya Akun
          </Link>
        </div>
      </div>
    </section>
  );
}
