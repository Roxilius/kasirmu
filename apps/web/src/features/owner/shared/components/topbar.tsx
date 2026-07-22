"use client";

import { Bell, ChevronRight, Menu, Search } from "lucide-react";
import { COLORS } from "@/shared/lib/theme";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useMemo } from "react";
import { useSidebar } from "@/features/owner/shared/components/sidebar-context";
import { useActiveTab } from "@/shared/contexts/active-tab-context";

const SEGMENT_LABELS: Record<string, string> = {
  owner: "Owner",
  dashboard: "Dashboard Bisnis",
  transaksi: "Transaksi",
  produk: "Produk & Stok",
  laporan: "Laporan & Analitik",
  keuangan: "Keuangan",
  promo: "Diskon & Promo",
  member: "Member",
  debtor: "Piutang / Debtor",
  kasir: "Manajemen Kasir",
  outlet: "Pengaturan Outlet",
  langganan: "Langganan & Tagihan",
  setting: "Pengaturan",
};

/** Label tab (untuk segmen breadcrumb terakhir, mis. "…› Sales Trend"). */
const TAB_LABELS: Record<string, string> = {
  overview: "Overview KPI",
  sales: "Sales Trend",
  live: "Live Activity",
  omzet: "Omzet",
  produk: "Produk",
  stok: "Stok",
  kasir: "Kinerja Kasir",
  subscription: "Paket Langganan",
  billing: "Tagihan",
  profile: "Profil Bisnis",
  payment_tax: "Pembayaran & Pajak",
  expense: "Pengeluaran",
  income: "Pendapatan Lain",
  pl: "Laba Rugi",
};

interface Crumb {
  label: string;
  href: string;
}

function deriveBreadcrumb(pathname: string | null): Crumb[] {
  if (!pathname) return [{ label: "Dashboard Bisnis", href: "/owner/dashboard" }];
  const parts = pathname.split("/").filter(Boolean);
  return parts.map((seg, i) => ({
    label: SEGMENT_LABELS[seg] ?? seg,
    // Segmen akar "owner" tak punya halaman index → arahkan ke dashboard.
    href: i === 0 ? "/owner/dashboard" : "/" + parts.slice(0, i + 1).join("/"),
  }));
}

export function OwnerTopBar() {
  const pathname = usePathname();
  const { toggle } = useSidebar();
  const activeTab = useActiveTab();
  const crumbs = useMemo(() => {
    const base = deriveBreadcrumb(pathname);
    if (activeTab) {
      const label = TAB_LABELS[activeTab] ?? activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
      base.push({ label, href: "" });
    }
    return base;
  }, [pathname, activeTab]);

  const mobileCrumb = crumbs[crumbs.length - 1]?.label ?? "Dashboard Bisnis";

  return (
    <header className="bg-white border-b border-gray-200 px-3 sm:px-6 py-2.5 sm:py-3 flex items-center gap-2 sm:gap-4 sticky top-0 z-20">
      <button
        type="button"
        onClick={toggle}
        aria-label="Buka menu"
        className="lg:hidden p-1.5 rounded-md hover:bg-gray-100 text-gray-600 shrink-0"
      >
        <Menu size={18} />
      </button>

      <div className="flex-1 min-w-0">
        <div className="hidden sm:flex items-center gap-1.5 text-[13px] flex-wrap">
          {crumbs.map((b, i) => {
            const isLast = i === crumbs.length - 1;
            return (
              <Fragment key={`${b.href}-${i}`}>
                {i > 0 && <ChevronRight size={13} className="text-gray-400 shrink-0" />}
                {isLast || !b.href ? (
                  <span className="text-gray-900 font-medium">{b.label}</span>
                ) : (
                  <Link href={b.href} className="text-gray-500 hover:text-gray-900 transition">
                    {b.label}
                  </Link>
                )}
              </Fragment>
            );
          })}
        </div>
        <div className="sm:hidden text-[13px] font-medium text-gray-900 truncate">
          {mobileCrumb}
        </div>
      </div>

      <div className="hidden md:block relative">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Cari produk, transaksi..."
          className="pl-8 pr-3 py-1.5 text-[12px] border border-gray-200 rounded-md w-44 lg:w-56 focus:outline-none focus:border-gray-400"
        />
      </div>

      <button
        type="button"
        aria-label="Cari"
        className="md:hidden p-1.5 rounded-md hover:bg-gray-100 text-gray-600"
      >
        <Search size={16} />
      </button>

      <button
        type="button"
        aria-label="Notifikasi"
        className="relative p-2 rounded-md hover:bg-gray-50 shrink-0"
      >
        <Bell size={16} className="text-gray-600" />
        <span
          className="absolute top-1 right-1 w-2 h-2 rounded-full"
          style={{ background: COLORS.roseBright }}
        />
      </button>
    </header>
  );
}
