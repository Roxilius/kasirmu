import { Star } from "lucide-react";
import { COLORS, BRAND_DARK, BRAND_LIGHT, WARN_BG } from "@/shared/lib/theme";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  avatar: string;
  bg: string;
  color: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "Sejak pakai KasirMu, laporan harian jadi langsung beres. Saya bisa pantau 3 cabang dari rumah, ngga perlu ngecek satu-satu.",
    name: "Ahmad Wijaya",
    role: "Owner Wijaya Mart · Surabaya",
    avatar: "AW",
    bg: COLORS.skyBg,
    color: COLORS.skyDark,
  },
  {
    quote:
      "Pertama kali kasir digital, takutnya ribet. Ternyata kasir saya yang baru sekalipun langsung bisa pakai dalam 1 hari. Mantap.",
    name: "Budi Santoso",
    role: "Owner Warung Barokah · Jakarta",
    avatar: "BS",
    bg: BRAND_LIGHT,
    color: BRAND_DARK,
  },
  {
    quote:
      "QRIS dan e-wallet langsung tersedia, pelanggan happy. Transfer stok antar outlet juga gampang. Worth it banget paket Pro-nya.",
    name: "Hendra Setiawan",
    role: "Owner Kopi Hendra · Bali",
    avatar: "HS",
    bg: WARN_BG,
    color: COLORS.goldFg2,
  },
];

export function Testimonials() {
  return (
    <section id="testimoni" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <span
          className="inline-block rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-wider"
          style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
        >
          Testimoni
        </span>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
          Dipercaya 376+ owner UMKM.
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-gray-600">
          Dari warung makan, minimarket, sampai jaringan kafe — cerita mereka tentang KasirMu.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <figure
            key={t.name}
            className="flex flex-col rounded-xl border border-gray-200 bg-white p-6"
          >
            <div className="flex gap-0.5 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={14} fill="currentColor" stroke="none" />
              ))}
            </div>
            <blockquote className="mt-4 flex-1 text-[14px] leading-relaxed text-gray-700">
              &ldquo;{t.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-full text-[12px] font-semibold"
                style={{ background: t.bg, color: t.color }}
              >
                {t.avatar}
              </span>
              <div>
                <div className="text-[13px] font-semibold text-gray-900">{t.name}</div>
                <div className="text-[11.5px] text-gray-500">{t.role}</div>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
