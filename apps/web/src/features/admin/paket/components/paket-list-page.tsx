"use client";

import {
  CheckCircle2,
  Crown,
  Download,
  Pencil,
  Plus,
  Rocket,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { PaketScreenView } from "@/features/admin/paket/api/views";
import {
  BRAND,
  BRAND_DARK,
  BRAND_LIGHT,
  INFO,
  INFO_BG,
  COLORS,
} from "@/shared/lib/theme";
import { fmtNumber, fmtRp } from "@/shared/lib/format";
import type { PaketTier } from "@kasirmu/types";

const TIER_META: Record<PaketTier, { icon: LucideIcon; bg: string; color: string }> = {
  starter: { icon: Rocket, bg: BRAND_LIGHT, color: BRAND_DARK },
  pro: { icon: Crown, bg: INFO_BG, color: INFO },
  enterprise: { icon: ShieldCheck, bg: COLORS.violetBg, color: COLORS.violet800 },
};

function fmtLimit(n: number): string {
  return n === -1 ? "Unlimited" : fmtNumber(n);
}

export function PaketListPage({ initialData }: { initialData: PaketScreenView }) {
  const { pakets, features, stats } = initialData;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-1">
        <div>
          <h1 className="text-[22px] font-medium text-gray-900">Paket & Pricing</h1>
          <p className="text-[13px] text-gray-500">
            Kelola paket langganan, harga, batas penggunaan, dan matrix fitur per paket.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] border border-gray-200 rounded-md hover:bg-gray-50"
          >
            <Download size={13} />
            Export
          </button>
          <Link
            href="/admin/paket/new"
            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] text-white rounded-md"
            style={{ background: BRAND }}
          >
            <Plus size={13} />
            Tambah Paket
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4 mb-5">
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Total Paket</div>
          <div className="text-[18px] font-medium text-gray-900 mt-1">{stats.totalPakets}</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Total Subscriber</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: BRAND_DARK }}>
            {fmtNumber(stats.totalSubscribers)}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">MRR dari Paket</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: BRAND_DARK }}>
            {`Rp ${(stats.mrrTotal / 1_000_000).toFixed(1)} jt`}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Paket Terpopuler</div>
          <div className="text-[14px] font-medium text-gray-900 mt-1 truncate">
            {pakets.find((p) => p.id === stats.mostPopularId)?.name ?? "—"}
          </div>
        </div>
      </div>

      <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            {pakets.map((p) => {
              const meta = TIER_META[p.tier];
              const Icon = meta.icon;
              return (
                <div
                  key={p.id}
                  className="bg-white border border-gray-200 rounded-lg p-5 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ background: meta.bg }}
                    >
                      <Icon size={18} style={{ color: meta.color }} />
                    </div>
                    <Link
                      href={`/admin/paket/${p.id}/edit`}
                      className="text-[11px] flex items-center gap-1 text-gray-500 hover:text-gray-900"
                    >
                      <Pencil size={11} />
                      Edit
                    </Link>
                  </div>
                  <div>
                    <div className="text-[15px] font-medium text-gray-900">{p.name}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">{p.tagline}</div>
                  </div>
                  <div>
                    <div className="text-[20px] font-medium text-gray-900">
                      {p.priceMonthly === 0 ? "Gratis" : fmtRp(p.priceMonthly)}
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {p.priceMonthly === 0
                        ? `${p.trialDays} hari`
                        : `per bulan · Rp ${fmtNumber(p.priceYearly)}/tahun`}
                    </div>
                  </div>
                  <div className="border-t border-gray-100 pt-3 text-[12px] text-gray-600 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Outlet</span>
                      <span className="font-medium text-gray-900">{fmtLimit(p.maxOutlet)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Kasir</span>
                      <span className="font-medium text-gray-900">{fmtLimit(p.maxKasir)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">SKU</span>
                      <span className="font-medium text-gray-900">{fmtLimit(p.maxSku)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                    <Users size={11} />
                    <span>{fmtNumber(p.subscriberCount)} subscriber aktif</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <div>
                <div className="text-[14px] font-medium text-gray-900">Feature Matrix</div>
                <div className="text-[11px] text-gray-500">
                  Perbandingan fitur tiap paket. Klik <strong>Edit</strong> pada kartu di atas untuk ubah.
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-180">
                <thead style={{ background: COLORS.gray25 }}>
                  <tr className="border-b border-gray-200">
                    <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                      Fitur
                    </th>
                    {pakets.map((p) => (
                      <th
                        key={p.id}
                        className="text-center text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider"
                      >
                        {p.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {groupByCategory(features).map(([category, items]) => (
                    <FeatureCategoryRows
                      key={category}
                      category={category}
                      items={items}
                      pakets={pakets}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
      </>
    </div>
  );
}

function groupByCategory(
  features: { key: string; label: string; description: string; category: string }[],
): [string, typeof features][] {
  const map = new Map<string, typeof features>();
  for (const f of features) {
    const arr = map.get(f.category) ?? [];
    arr.push(f);
    map.set(f.category, arr);
  }
  return Array.from(map.entries());
}

function FeatureCategoryRows({
  category,
  items,
  pakets,
}: {
  category: string;
  items: { key: string; label: string; description: string }[];
  pakets: { id: string; features: string[] }[];
}) {
  return (
    <>
      <tr style={{ background: COLORS.gray25 }}>
        <td
          colSpan={pakets.length + 1}
          className="px-4 py-2 text-[10.5px] font-medium text-gray-500 uppercase tracking-wider"
        >
          {category}
        </td>
      </tr>
      {items.map((f) => (
        <tr key={f.key} className="border-t border-gray-100">
          <td className="px-4 py-2.5">
            <div className="text-[12.5px] text-gray-900">{f.label}</div>
            <div className="text-[11px] text-gray-500">{f.description}</div>
          </td>
          {pakets.map((p) => (
            <td key={p.id} className="px-4 py-2.5 text-center">
              {p.features.includes(f.key) ? (
                <CheckCircle2 size={15} style={{ color: BRAND }} className="inline" />
              ) : (
                <XCircle size={15} className="inline text-gray-300" />
              )}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
