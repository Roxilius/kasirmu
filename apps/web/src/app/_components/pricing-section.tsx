"use client";

import { Check, Crown, Rocket } from "lucide-react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { usePublicPakets } from "@/features/auth/hooks/use-public-pakets";
import { fmtNumber, fmtRp } from "@/shared/lib/format";
import { BRAND, BRAND_DARK, BRAND_LIGHT, INFO, INFO_BG } from "@/shared/lib/theme";
import type { PublicPaket } from "@/features/auth/types";

interface PricingCard {
  name: string;
  tagline: string;
  price: string;
  priceSuffix: string;
  ctaLabel: string;
  ctaHref: string;
  highlight?: boolean;
  badge?: string;
  features: string[];
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

const TIER_META: Record<
  PublicPaket["tier"],
  {
    icon: LucideIcon;
    iconBg: string;
    iconColor: string;
    ctaLabel: string;
    highlight?: boolean;
    badge?: string;
    extraBullets: string[];
  }
> = {
  starter: {
    icon: Rocket,
    iconBg: BRAND_LIGHT,
    iconColor: BRAND_DARK,
    ctaLabel: "Pilih Starter",
    highlight: true,
    badge: "Paling Populer",
    extraBullets: ["QRIS & e-wallet", "Support email"],
  },
  pro: {
    icon: Crown,
    iconBg: INFO_BG,
    iconColor: INFO,
    ctaLabel: "Pilih Pro",
    extraBullets: ["Laporan lanjutan", "Priority support"],
  },
  enterprise: {
    icon: Crown,
    iconBg: INFO_BG,
    iconColor: INFO,
    ctaLabel: "Hubungi Sales",
    extraBullets: [],
  },
};

function paketToCard(p: PublicPaket): PricingCard {
  const meta = TIER_META[p.tier];
  const fmtLimit = (n: number) => (n < 0 ? "Unlimited" : fmtNumber(n));
  const dynamicBullets = [
    `${fmtLimit(p.maxOutlet)} outlet, ${fmtLimit(p.maxKasir)} kasir`,
    `${fmtLimit(p.maxSku)} SKU produk`,
  ];
  return {
    name: p.name,
    tagline: p.tagline,
    price: fmtRp(p.priceMonthly),
    priceSuffix: p.trialDays > 0 ? `per bulan · trial ${p.trialDays} hari` : "per bulan",
    ctaLabel: meta.ctaLabel,
    ctaHref: `/register?paket=${p.tier}`,
    highlight: meta.highlight,
    badge: meta.badge,
    features: [...dynamicBullets, ...meta.extraBullets],
    icon: meta.icon,
    iconBg: meta.iconBg,
    iconColor: meta.iconColor,
  };
}

export function PricingSection() {
  const { data, loading } = usePublicPakets();
  const cards = data.map(paketToCard);

  return (
    <section id="paket" className="bg-gray-50/60 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span
            className="inline-block rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-wider"
            style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
          >
            Paket & Harga
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
            Pilih paket sesuai skala bisnis Anda.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-gray-600">
            Mulai gratis 14 hari. Upgrade kapan saja, downgrade akhir periode. Tanpa biaya
            tersembunyi.
          </p>
        </div>

        {loading ? (
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-gray-200 bg-white p-6 animate-pulse"
              >
                <div className="h-10 w-10 rounded-lg bg-gray-200" />
                <div className="mt-4 h-5 w-24 rounded bg-gray-200" />
                <div className="mt-2 h-4 w-40 rounded bg-gray-100" />
                <div className="mt-5 h-8 w-32 rounded bg-gray-200" />
                <div className="mt-6 space-y-2">
                  <div className="h-3 w-3/4 rounded bg-gray-100" />
                  <div className="h-3 w-2/3 rounded bg-gray-100" />
                  <div className="h-3 w-1/2 rounded bg-gray-100" />
                </div>
                <div className="mt-6 h-10 w-full rounded-md bg-gray-200" />
              </div>
            ))}
          </div>
        ) : (
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
            {cards.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.name}
                  className={`relative flex flex-col rounded-xl border bg-white p-6 ${
                    p.highlight ? "border-2 shadow-lg" : "border-gray-200"
                  }`}
                  style={p.highlight ? { borderColor: BRAND } : undefined}
                >
                  {p.badge && (
                    <span
                      className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-white"
                      style={{ background: BRAND }}
                    >
                      {p.badge}
                    </span>
                  )}
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-lg"
                    style={{ background: p.iconBg }}
                  >
                    <Icon size={18} style={{ color: p.iconColor }} />
                  </span>
                  <h3 className="mt-4 text-[18px] font-semibold text-gray-900">{p.name}</h3>
                  <p className="mt-1 text-[13px] text-gray-500">{p.tagline}</p>

                  <div className="mt-5">
                    <div className="text-3xl font-semibold tracking-tight text-gray-900">
                      {p.price}
                    </div>
                    <div className="text-[12px] text-gray-500">{p.priceSuffix}</div>
                  </div>

                  <ul className="mt-5 flex-1 space-y-2.5">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-[13.5px] text-gray-700">
                        <Check size={15} className="mt-0.5 shrink-0" style={{ color: BRAND }} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={p.ctaHref}
                    className={`mt-6 inline-flex h-11 items-center justify-center rounded-md text-[13.5px] font-medium transition ${
                      p.highlight
                        ? "text-white shadow-sm hover:opacity-90"
                        : "border border-gray-200 bg-white text-gray-800 hover:bg-gray-50"
                    }`}
                    style={p.highlight ? { background: BRAND } : undefined}
                  >
                    {p.ctaLabel}
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-8 text-center text-[12.5px] text-gray-500">
          Butuh paket khusus enterprise?{" "}
          <a href="mailto:sales@KasirMu.id" className="font-medium" style={{ color: BRAND }}>
            Hubungi sales
          </a>
        </div>
      </div>
    </section>
  );
}
