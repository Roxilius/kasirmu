"use client";

import { Bell, ChevronRight, Menu, Search } from "lucide-react";
import { COLORS } from "@/shared/lib/theme";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useMemo } from "react";
import { useBreadcrumb } from "@/features/admin/shared/components/breadcrumb-context";
import { useSidebar } from "@/features/admin/shared/components/sidebar-context";
import { useActiveTab } from "@/shared/contexts/active-tab-context";

const SEGMENT_LABELS: Record<string, string> = {
  admin: "Admin",
  dashboard: "Dashboard SaaS",
  users: "User Management",
  subscriptions: "Subscription Management",
  paket: "Paket & Pricing",
  payments: "Payment Monitoring",
  features: "Feature Toggle",
  support: "Support",
  config: "Global Config",
  campaign: "Campaign",
  queue: "Pending Queue",
  failed: "Failed Payments",
  edit: "Edit",
  new: "Tambah Baru",
};

/** Label tab (untuk segmen breadcrumb terakhir, mis. "…› Overview"). */
const TAB_LABELS: Record<string, string> = {
  overview: "Overview",
  revenue: "Revenue Analytics",
  growth: "Growth & Churn",
  billing: "Billing History",
  changes: "Change Log",
  pending: "Pending",
};

interface Crumb {
  label: string;
  href: string;
}

function deriveBreadcrumb(pathname: string | null, labels: Record<string, string>): Crumb[] {
  if (!pathname) return [{ label: "Admin", href: "/admin" }];
  const parts = pathname.split("/").filter(Boolean);
  return parts.map((seg, i) => ({
    label: SEGMENT_LABELS[seg] ?? labels[seg] ?? seg,
    href: "/" + parts.slice(0, i + 1).join("/"),
  }));
}

export function AdminTopBar() {
  const pathname = usePathname();
  const { toggle } = useSidebar();
  const { labels } = useBreadcrumb();
  const activeTab = useActiveTab();
  const crumbs = useMemo(() => {
    const base = deriveBreadcrumb(pathname, labels);
    if (activeTab) {
      const label = TAB_LABELS[activeTab] ?? activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
      base.push({ label, href: "" });
    }
    return base;
  }, [pathname, labels, activeTab]);

  // On mobile keep only the leaf crumb to save space.
  const mobileCrumb = crumbs[crumbs.length - 1]?.label ?? "Admin";

  return (
    <header className="bg-white border-b border-gray-200 px-3 sm:px-6 py-2.5 sm:py-3 flex items-center gap-2 sm:gap-4 sticky top-0 z-20">
      {/* Hamburger (mobile only) */}
      <button
        type="button"
        onClick={toggle}
        aria-label="Buka menu"
        className="lg:hidden p-1.5 rounded-md hover:bg-gray-100 text-gray-600 shrink-0"
      >
        <Menu size={18} />
      </button>

      {/* Breadcrumb */}
      <div className="flex-1 min-w-0">
        {/* Desktop / tablet: full breadcrumb */}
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
        {/* Mobile: only leaf */}
        <div className="sm:hidden text-[13px] font-medium text-gray-900 truncate">
          {mobileCrumb}
        </div>
      </div>

      {/* Search — hidden on small mobile, narrow on tablet, full on desktop */}
      <div className="hidden md:block relative">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Cari owner, sub ID..."
          className="pl-8 pr-3 py-1.5 text-[12px] border border-gray-200 rounded-md w-40 lg:w-56 focus:outline-none focus:border-gray-400"
        />
      </div>

      {/* Mobile-only search icon */}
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
