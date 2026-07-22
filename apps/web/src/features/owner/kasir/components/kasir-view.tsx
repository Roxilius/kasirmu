"use client";

import { Clock, Users } from "lucide-react";
import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { COLORS, BRAND_LIGHT } from "@/shared/lib/theme";
import type { KasirScreenView } from "../api/views";
import { KasirList } from "./kasir-list";
import { ShiftList } from "./shift-list";

const TABS = [
  { id: "kasir", label: "Manajemen Kasir", icon: Users },
  { id: "shift", label: "Shift Kasir", icon: Clock },
] as const;

export function KasirView({ initialData }: { initialData: KasirScreenView }) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const active = initialData.filter.tab;

  const switchTab = (id: "kasir" | "shift") => {
    startTransition(() => {
      router.push(id === "kasir" ? pathname : `${pathname}?tab=shift`);
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-5">
        <h1 className="text-[20px] font-semibold text-gray-900">Manajemen Kasir</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">
          Kelola akun kasir, outlet assignment, permission, dan monitoring shift
        </p>
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => switchTab(id)}
            className="flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium border-b-2 -mb-px transition"
            style={
              active === id
                ? {
                    borderColor: COLORS.brand,
                    color: COLORS.brandDark,
                    background: BRAND_LIGHT,
                    borderRadius: "6px 6px 0 0",
                  }
                : { borderColor: "transparent", color: COLORS.gray500 }
            }
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {active === "kasir" ? (
        <KasirList
          data={initialData.kasirs}
          stats={initialData.kasirStats}
          outlets={initialData.outlets}
          activePaket={initialData.activePaket}
        />
      ) : (
        <ShiftList
          data={initialData.shifts}
          stats={initialData.shiftStats}
          stab={initialData.filter.stab}
        />
      )}
    </div>
  );
}
