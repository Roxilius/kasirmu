"use client";

import {
  BarChart2,
  Cog,
  CreditCard,
  LayoutDashboard,
  Package,
  Receipt,
  Settings,
  Store,
  Tag,
  UserRound,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { useSidebar } from "@/features/owner/shared/components/sidebar-context";
import { UserMenu } from "@/features/auth";
import type { PublicUser } from "@/features/auth/types";
import { COLORS, BRAND, BRAND_DARK, BRAND_LIGHT } from "@/shared/lib/theme";

interface SidebarItem {
  id: string;
  href: string;
  label: string;
  icon: LucideIcon;
  enabled: boolean;
}

const ITEMS: SidebarItem[] = [
  {
    id: "dashboard",
    href: "/owner/dashboard",
    label: "Dashboard Bisnis",
    icon: LayoutDashboard,
    enabled: true,
  },
  { id: "transaksi", href: "/owner/transaksi", label: "Transaksi", icon: Receipt, enabled: true },
  { id: "produk", href: "/owner/produk", label: "Produk & Stok", icon: Package, enabled: true },
  {
    id: "laporan",
    href: "/owner/laporan",
    label: "Laporan & Analitik",
    icon: BarChart2,
    enabled: true,
  },
  { id: "keuangan", href: "/owner/keuangan", label: "Keuangan", icon: Wallet, enabled: true },
  { id: "promo", href: "/owner/promo", label: "Diskon & Promo", icon: Tag, enabled: true },
  { id: "member", href: "/owner/member", label: "Member", icon: UserRound, enabled: true },
  { id: "debtor", href: "/owner/debtor", label: "Piutang", icon: CreditCard, enabled: true },
  { id: "kasir", href: "/owner/kasir", label: "Manajemen Kasir", icon: Users, enabled: true },
  {
    id: "outlet",
    href: "/owner/outlet",
    label: "Pengaturan Outlet",
    icon: Settings,
    enabled: true,
  },
  {
    id: "langganan",
    href: "/owner/langganan",
    label: "Langganan & Tagihan",
    icon: Zap,
    enabled: true,
  },
  { id: "setting", href: "/owner/setting", label: "Pengaturan", icon: Cog, enabled: true },
];

export function OwnerSidebar({ user }: { user: PublicUser }) {
  const pathname = usePathname();
  const { open, setOpen } = useSidebar();

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed lg:sticky inset-y-0 left-0 top-0 z-40 w-60 bg-white border-r border-gray-200 flex flex-col shrink-0 transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{ height: "100vh" }}
      >
        {/* Brand */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: BRAND }}
            >
              <Store size={18} color="white" />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-medium text-gray-900 leading-tight">KasirMu</div>
              <div className="text-[10px] text-gray-500 -mt-0.5">Dashboard Owner</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Tutup menu"
            className="lg:hidden p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
          >
            <X size={16} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 overflow-y-auto">
          <div className="text-[10px] uppercase tracking-wider text-gray-400 font-medium px-3 pb-1.5 pt-1">
            Bisnis Saya
          </div>
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname?.startsWith(item.href);
            const base =
              "w-full flex items-center gap-2.5 px-3 py-2 rounded-md mb-0.5 text-[13px] text-left transition";
            const style = isActive
              ? { background: BRAND_LIGHT, color: BRAND_DARK, fontWeight: 500 }
              : { color: COLORS.gray600 };

            const content = (
              <>
                <Icon size={16} style={{ color: isActive ? BRAND : COLORS.gray500 }} />
                <span className="flex-1">{item.label}</span>
                {!item.enabled && (
                  <span className="text-[9px] text-gray-400 uppercase tracking-wider">soon</span>
                )}
              </>
            );

            if (!item.enabled) {
              return (
                <div
                  key={item.id}
                  className={`${base} opacity-50 cursor-not-allowed`}
                  style={style}
                >
                  {content}
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                className={`${base} hover:bg-gray-50`}
                style={style}
              >
                {content}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="px-3 py-3 border-t border-gray-100">
          <UserMenu user={user} />
        </div>
      </aside>
    </>
  );
}
