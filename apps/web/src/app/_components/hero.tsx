import { ArrowRight, Check, LineChart, Package, Receipt, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { BRAND, BRAND_DARK, BRAND_LIGHT, INFO, INFO_BG, WARN, WARN_BG } from "@/shared/lib/theme";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Decorative gradient backdrop */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(29,158,117,0.18), transparent 60%), radial-gradient(ellipse 60% 50% at 90% 30%, rgba(55,138,221,0.12), transparent 60%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(0,0,0,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.04)_1px,transparent_1px)] bg-size-[36px_36px] mask-[radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-24">
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium"
            style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
          >
            <Sparkles size={12} />
            Baru: Marketplace sync untuk paket Pro
          </span>

          <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-gray-900 sm:text-5xl lg:text-[56px]">
            Kasir digital untuk
            <br />
            <span style={{ color: BRAND }}>UMKM</span> Indonesia.
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-gray-600 sm:text-base">
            Kelola outlet, kasir, stok, dan laporan dari satu dashboard —{" "}
            <strong className="text-gray-900">offline-first</strong> dan siap multi-cabang. Mulai
            gratis, tanpa kartu kredit.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md px-6 text-[14px] font-medium text-white shadow-sm transition hover:opacity-90"
              style={{ background: BRAND }}
            >
              Coba Gratis 14 Hari
              <ArrowRight size={15} />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-gray-200 bg-white px-6 text-[14px] font-medium text-gray-800 hover:bg-gray-50"
            >
              Sudah Punya Akun? Masuk
            </Link>
          </div>

          <div className="mt-6 flex items-center gap-4 text-[12px] text-gray-500">
            <div className="flex items-center gap-1.5">
              <Check size={14} style={{ color: BRAND }} />
              Tanpa kartu kredit
            </div>
            <div className="flex items-center gap-1.5">
              <Check size={14} style={{ color: BRAND }} />
              Aktif dalam 5 menit
            </div>
          </div>
        </div>

        {/* Hero illustration — POS dashboard mockup */}
        <HeroMockup />
      </div>
    </section>
  );
}

function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      {/* Card glow */}
      <div
        aria-hidden
        className="absolute -inset-4 -z-10 rounded-3xl opacity-50 blur-2xl"
        style={{
          background: "linear-gradient(135deg, rgba(29,158,117,0.35), rgba(55,138,221,0.25))",
        }}
      />
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl shadow-emerald-900/5">
        {/* Browser chrome */}
        <div className="flex items-center gap-1.5 border-b border-gray-100 bg-gray-50 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400/60" />
          <div className="ml-3 rounded bg-white px-2 py-0.5 text-[10px] text-gray-400">
            app.KasirMu.id/dashboard
          </div>
        </div>

        {/* Mocked dashboard */}
        <div className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-[12px] text-gray-500">Penjualan Hari Ini</div>
              <div className="text-2xl font-semibold text-gray-900">Rp 4.280.500</div>
            </div>
            <span
              className="rounded-md px-2 py-1 text-[11px] font-medium"
              style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
            >
              +18% vs kemarin
            </span>
          </div>

          {/* Fake chart */}
          <div className="mt-4 flex h-24 items-end gap-1.5">
            {[40, 65, 50, 80, 70, 95, 85, 100, 75, 60, 90, 78].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm"
                style={{
                  height: `${h}%`,
                  background: `linear-gradient(180deg, ${BRAND} 0%, ${BRAND_LIGHT} 100%)`,
                  opacity: 0.85,
                }}
              />
            ))}
          </div>

          {/* KPI tiles */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <MockTile
              icon={Receipt}
              label="Transaksi"
              value="184"
              tint={BRAND_LIGHT}
              color={BRAND_DARK}
            />
            <MockTile icon={Users} label="Kasir Aktif" value="3" tint={INFO_BG} color={INFO} />
            <MockTile icon={Package} label="Stok Menipis" value="12" tint={WARN_BG} color={WARN} />
          </div>

          {/* Recent row */}
          <div className="mt-4 space-y-2">
            {[
              { who: "Sari", what: "INV-2026-0584", amount: "Rp 87.500", time: "2m" },
              { who: "Rina", what: "INV-2026-0583", amount: "Rp 152.000", time: "5m" },
              { who: "Sari", what: "INV-2026-0582", amount: "Rp 38.000", time: "11m" },
            ].map((r, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-md border border-gray-100 bg-gray-50/60 px-3 py-2 text-[12px]"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-medium"
                    style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
                  >
                    {r.who[0]}
                  </span>
                  <div>
                    <div className="font-medium text-gray-900">{r.what}</div>
                    <div className="text-[10px] text-gray-500">
                      Kasir {r.who} · {r.time} lalu
                    </div>
                  </div>
                </div>
                <div className="font-mono text-[12px] text-gray-900">{r.amount}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating mini card */}
      <div className="absolute -bottom-4 -left-4 hidden rounded-xl border border-gray-200 bg-white p-3 shadow-lg sm:flex items-center gap-2.5">
        <span
          className="flex h-9 w-9 items-center justify-center rounded-md"
          style={{ background: BRAND_LIGHT }}
        >
          <LineChart size={16} style={{ color: BRAND }} />
        </span>
        <div className="leading-tight">
          {/* Ilustrasi (angka contoh); "MRR" = metrik platform, bukan milik owner → "Omzet". */}
          <div className="text-[11px] text-gray-500">Omzet bulan ini</div>
          <div className="text-[14px] font-semibold text-gray-900">Rp 46,2 jt</div>
        </div>
      </div>
    </div>
  );
}

function MockTile({
  icon: Icon,
  label,
  value,
  tint,
  color,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  tint: string;
  color: string;
}) {
  return (
    <div className="rounded-md border border-gray-100 bg-white p-2.5">
      <div className="flex items-center justify-between">
        <span
          className="flex h-6 w-6 items-center justify-center rounded"
          style={{ background: tint }}
        >
          <Icon size={12} style={{ color }} />
        </span>
        <span className="text-[10px] text-gray-400">{label}</span>
      </div>
      <div className="mt-1 text-[15px] font-semibold text-gray-900">{value}</div>
    </div>
  );
}
