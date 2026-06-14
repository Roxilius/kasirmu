import {
  BarChart3,
  CreditCard,
  Package,
  Smartphone,
  Store,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BRAND, BRAND_DARK, BRAND_LIGHT, INFO, INFO_BG, WARN, WARN_BG } from "@/shared/lib/theme";

interface Feature {
  icon: LucideIcon;
  title: string;
  desc: string;
  iconBg: string;
  iconColor: string;
}

const FEATURES: Feature[] = [
  {
    icon: Store,
    title: "Multi-Outlet",
    desc: "Kelola banyak cabang dari satu dashboard. Transfer stok, monitor penjualan per outlet.",
    iconBg: BRAND_LIGHT,
    iconColor: BRAND,
  },
  {
    icon: BarChart3,
    title: "Laporan Real-Time",
    desc: "Lihat penjualan, profit, dan stok terlaris langsung. Export PDF/Excel kapan saja.",
    iconBg: INFO_BG,
    iconColor: INFO,
  },
  {
    icon: Package,
    title: "Stok Terkontrol",
    desc: "Stock in/out, opname, dan adjustment dengan audit trail. Notifikasi stok menipis.",
    iconBg: WARN_BG,
    iconColor: WARN,
  },
  {
    icon: Users,
    title: "Multi-Kasir & Role",
    desc: "Tambah kasir dengan permission custom. Owner tetap pegang kontrol penuh.",
    iconBg: BRAND_LIGHT,
    iconColor: BRAND,
  },
  {
    icon: CreditCard,
    title: "Pembayaran Lengkap",
    desc: "Tunai, QRIS, e-wallet, kartu, dan transfer bank — semua dalam satu sistem.",
    iconBg: INFO_BG,
    iconColor: INFO,
  },
  {
    icon: Smartphone,
    title: "Akses Dimana Saja",
    desc: "Web responsive untuk tablet kasir, monitor laporan dari HP di mana pun.",
    iconBg: BRAND_LIGHT,
    iconColor: BRAND,
  },
];

export function Features() {
  return (
    <section id="fitur" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <span
          className="inline-block rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-wider"
          style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
        >
          Fitur Unggulan
        </span>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
          Semua yang bisnis Anda butuhkan, di satu aplikasi.
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-gray-600">
          Dirancang dari pengalaman ratusan owner UMKM. Mudah dipakai kasir baru, tapi powerful
          untuk bisnis yang scaling.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.title}
              className="group rounded-xl border border-gray-200 bg-white p-5 transition hover:border-gray-300 hover:shadow-md"
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-lg"
                style={{ background: f.iconBg }}
              >
                <Icon size={20} style={{ color: f.iconColor }} />
              </span>
              <h3 className="mt-4 text-[16px] font-semibold text-gray-900">{f.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-gray-600">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
