"use client";

import { BarChart2, Loader2, Package, RotateCcw, ShoppingBag, Users } from "lucide-react";
import { useCallback, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { COLORS, BRAND_LIGHT, BRAND_DARK } from "@/shared/lib/theme";
import { useUrlTab } from "@/shared/hooks/use-url-tab";
import type { LaporanScreenView } from "../api/views";
import { TabOmzet } from "./tab-omzet";
import { TabProduk } from "./tab-produk";
import { TabStok } from "./tab-stok";
import { TabKasir } from "./tab-kasir";

const TABS = [
  { id: "omzet", label: "Omzet", icon: BarChart2 },
  { id: "produk", label: "Produk", icon: ShoppingBag },
  { id: "stok", label: "Stok", icon: Package },
  { id: "kasir", label: "Kinerja Kasir", icon: Users },
] as const;

const PERIOD_OPTIONS = [
  { label: "7 Hari", days: 7 },
  { label: "30 Hari", days: 30 },
  { label: "90 Hari", days: 90 },
  { label: "1 Tahun", days: 365 },
] as const;

type Tab = (typeof TABS)[number]["id"];
const TAB_IDS = TABS.map((t) => t.id);

export function LaporanView({ initialData }: { initialData: LaporanScreenView }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const { filter, data } = initialData;
  const [tab, setTab] = useUrlTab<Tab>(TAB_IDS, "omzet");

  const currentFrom = filter.from ?? "";
  const currentTo = filter.to ?? "";
  const customRangeActive = Boolean(currentFrom || currentTo);
  const activePeriodIdx = customRangeActive
    ? -1
    : PERIOD_OPTIONS.findIndex((p) => p.days === filter.periodDays);

  const setParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      // Baca URL live (termasuk ?tab= yang ditulis useUrlTab via replaceState) agar tab terjaga.
      const next = new URLSearchParams(window.location.search);
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === "") next.delete(k);
        else next.set(k, v);
      }
      startTransition(() => {
        router.push(next.toString() ? `${pathname}?${next}` : pathname);
      });
    },
    [pathname, router],
  );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-5">
        <h1 className="text-[20px] font-semibold text-gray-900">Laporan &amp; Analitik</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">
          Pantau performa bisnis, produk, stok, dan kasir
        </p>
      </div>

      {/* Period filter bar */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <div className="flex gap-1">
          {PERIOD_OPTIONS.map((p, i) => (
            <button
              key={p.label}
              type="button"
              onClick={() =>
                setParams({ periodDays: String(p.days), from: undefined, to: undefined })
              }
              className="px-3 py-1.5 text-[12px] font-medium rounded-md transition"
              style={
                i === activePeriodIdx
                  ? { background: BRAND_LIGHT, color: BRAND_DARK }
                  : { background: COLORS.gray100, color: COLORS.gray500 }
              }
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 ml-1">
          <span className="text-[11px] text-gray-500">Dari</span>
          <input
            type="date"
            value={currentFrom}
            max={currentTo || undefined}
            onChange={(e) =>
              setParams({ from: e.target.value || undefined, periodDays: undefined })
            }
            className="px-3 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none bg-white text-gray-700"
          />
          <span className="text-[11px] text-gray-500">Sampai</span>
          <input
            type="date"
            value={currentTo}
            min={currentFrom || undefined}
            onChange={(e) => setParams({ to: e.target.value || undefined, periodDays: undefined })}
            className="px-3 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none bg-white text-gray-700"
          />
          {customRangeActive && (
            <button
              type="button"
              onClick={() => setParams({ periodDays: "30", from: undefined, to: undefined })}
              title="Reset ke 30 hari terakhir"
              className="flex items-center gap-1 px-2 py-1.5 text-[11px] text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md"
            >
              <RotateCcw size={11} /> Reset
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200 overflow-x-auto overflow-y-hidden">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className="flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium border-b-2 -mb-px transition whitespace-nowrap"
            style={
              tab === id
                ? {
                    borderColor: COLORS.brand,
                    color: BRAND_DARK,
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

      {isPending || !data ? (
        <div className="flex items-center justify-center py-24 gap-2 text-gray-400">
          <Loader2 size={16} className="animate-spin" />
          <span className="text-[13px]">Memuat laporan...</span>
        </div>
      ) : (
        <>
          {tab === "omzet" && (
            <TabOmzet
              harian={data.omzetHarian}
              mingguan={data.omzetMingguan}
              bulanan={data.omzetBulanan}
            />
          )}
          {tab === "produk" && <TabProduk products={data.topProducts} />}
          {tab === "stok" && <TabStok stock={data.stockReport} />}
          {tab === "kasir" && <TabKasir kasirs={data.kasirPerformance} />}
        </>
      )}
    </div>
  );
}
