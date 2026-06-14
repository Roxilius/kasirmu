import { ChevronRight, Store } from "lucide-react";
import { StatusBadge } from "@/features/admin/shared/components/badges";
import { BRAND, BRAND_LIGHT } from "@/shared/lib/theme";
import { fmtNumber, fmtRpCompact } from "@/shared/lib/format";
import type { Owner, Toko } from "@kasirmu/types";

export function OwnerOverview({ owner, tokos }: { owner: Owner; tokos: Toko[] }) {
  const totalSales = tokos.reduce((s, t) => s + t.sales_30d, 0);
  const totalKasir = tokos.reduce((s, t) => s + t.kasirs, 0);

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="p-5">
        <div className="text-[15px] font-semibold text-gray-900">Bisnis &amp; Outlet</div>
        <div className="text-[12.5px] text-gray-500 mt-0.5">{owner.business}</div>

        <div className="grid grid-cols-3 gap-4 mt-5">
          <Stat label="Outlet aktif" value={String(tokos.length)} unit="cabang" />
          <Stat label="Kasir terdaftar" value={fmtNumber(totalKasir)} unit="orang" />
          <Stat
            label="Revenue bulan ini"
            value={totalSales ? fmtRpCompact(totalSales) : "—"}
          />
        </div>
      </div>

      <div className="border-t border-gray-100 px-5 py-4">
        <div className="text-[10.5px] uppercase tracking-wider text-gray-400 font-medium mb-2.5">
          Outlet
        </div>
        <div className="space-y-1">
          {tokos.map((t) => (
            <button
              key={t.id}
              type="button"
              className="w-full flex items-center gap-3 rounded-lg px-2 py-2.5 text-left transition hover:bg-gray-50"
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: BRAND_LIGHT }}
              >
                <Store size={16} style={{ color: BRAND }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[13px] font-medium text-gray-900 truncate">{t.name}</span>
                  {t.status !== "active" && <StatusBadge status={t.status} />}
                </div>
                <div className="text-[12px] text-gray-500 truncate">
                  {t.address} · {t.kasirs} kasir
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-300 shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div>
      <div className="text-[11.5px] text-gray-500">{label}</div>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="text-[22px] font-semibold text-gray-900">{value}</span>
        {unit && <span className="text-[12px] text-gray-400">{unit}</span>}
      </div>
    </div>
  );
}
