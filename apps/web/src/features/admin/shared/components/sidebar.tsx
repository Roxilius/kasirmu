"use client";

import {
  CreditCard,
  LayoutDashboard,
  Megaphone,
  MessageCircle,
  Package,
  Receipt,
  Settings,
  ShieldCheck,
  ToggleRight,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { useSidebar } from "@/features/admin/shared/components/sidebar-context";
import { UserMenu } from "@/features/auth";
import type { PublicUser } from "@/features/auth/types";
import type { SidebarCounts } from "@/features/admin/shared/api/views";
import { COLORS, BRAND, BRAND_DARK, BRAND_LIGHT, ERR } from "@/shared/lib/theme";

interface SidebarItem {
  id: string;
  href: string;
  label: string;
  icon: LucideIcon;
  enabled: boolean;
  badgeColor?: string;
}

// Angka count/badge TIDAK hardcode di sini — datang dari endpoint stats via
// `getSidebarCounts()` (shared/api/views.ts), dioper layout server sebagai prop.
const ITEMS: SidebarItem[] = [
  {
    id: "dashboard",
    href: "/admin/dashboard",
    label: "Dashboard SaaS",
    icon: LayoutDashboard,
    enabled: true,
  },
  { id: "users", href: "/admin/users", label: "User Management", icon: Users, enabled: true },
  {
    id: "subscriptions",
    href: "/admin/subscriptions",
    label: "Subscriptions",
    icon: CreditCard,
    enabled: true,
    badgeColor: ERR,
  },
  { id: "paket", href: "/admin/paket", label: "Paket & Pricing", icon: Package, enabled: true },
  {
    id: "payments",
    href: "/admin/payments",
    label: "Payment Monitoring",
    icon: Receipt,
    enabled: true,
    badgeColor: ERR,
  },
  {
    id: "features",
    href: "/admin/features",
    label: "Feature Toggle",
    icon: ToggleRight,
    enabled: false,
  },
  { id: "support", href: "/admin/support", label: "Support", icon: MessageCircle, enabled: false },
  { id: "config", href: "/admin/config", label: "Global Config", icon: Settings, enabled: true },
  { id: "campaign", href: "/admin/campaign", label: "Campaign", icon: Megaphone, enabled: false },
];

/** Count informasional (0 tetap tampil). */
function pickCount(id: string, c?: SidebarCounts): number | undefined {
  if (id === "users") return c?.users;
  if (id === "paket") return c?.paket;
  return undefined;
}

/** Badge antrian butuh perhatian — sembunyikan bila 0 (tidak ada yang perlu ditindak). */
function pickBadge(id: string, c?: SidebarCounts): number | undefined {
  const v = id === "subscriptions" ? c?.subscriptions : id === "payments" ? c?.payments : undefined;
  return v ? v : undefined;
}

export function AdminSidebar({
  user,
  counts,
}: Readonly<{ user: PublicUser; counts?: SidebarCounts }>) {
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
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: BRAND }}
            >
              <ShieldCheck size={18} color="white" />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-medium text-gray-900 leading-tight">KasirMu</div>
              <div className="text-[10px] text-gray-500 -mt-0.5">Super Admin Console</div>
            </div>
          </div>
          {/* Close button (mobile only) */}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Tutup menu"
            className="lg:hidden p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="flex-1 py-3 px-2 overflow-y-auto">
          <div className="text-[10px] uppercase tracking-wider text-gray-400 font-medium px-3 pb-1.5 pt-1">
            SaaS Management
          </div>
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname?.startsWith(item.href);
            const count = pickCount(item.id, counts);
            const badge = pickBadge(item.id, counts);
            const baseCls =
              "w-full flex items-center gap-2.5 px-3 py-2 rounded-md mb-0.5 text-[13px] text-left transition";
            const stateCls = isActive ? "font-medium" : "hover:bg-gray-50";
            const enabledCls = !item.enabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer";

            const content = (
              <>
                <Icon size={16} style={{ color: isActive ? BRAND : COLORS.gray500 }} />
                <span className="flex-1">{item.label}</span>
                {count != null && (
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                    style={
                      isActive
                        ? { background: BRAND, color: "white" }
                        : { background: COLORS.gray100, color: COLORS.gray500 }
                    }
                  >
                    {count}
                  </span>
                )}
                {badge != null && (
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded-full font-medium text-white"
                    style={{ background: item.badgeColor || BRAND }}
                  >
                    {badge}
                  </span>
                )}
                {!item.enabled && (
                  <span className="text-[9px] text-gray-400 uppercase tracking-wider">soon</span>
                )}
              </>
            );

            const style = isActive
              ? { background: BRAND_LIGHT, color: BRAND_DARK }
              : { color: COLORS.gray600 };

            if (!item.enabled) {
              return (
                <div key={item.id} className={`${baseCls} ${stateCls} ${enabledCls}`} style={style}>
                  {content}
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                className={`${baseCls} ${stateCls} ${enabledCls}`}
                style={style}
              >
                {content}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-3 border-t border-gray-100">
          <UserMenu user={user} />
        </div>
      </aside>
    </>
  );
}
