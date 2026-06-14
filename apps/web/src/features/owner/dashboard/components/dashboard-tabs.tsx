"use client";

import { COLORS, BRAND } from "@/shared/lib/theme";
import { useUrlTab } from "@/shared/hooks/use-url-tab";
import type { OwnerDashboardView } from "@/features/owner/dashboard/api/views";
import { OverviewKPI } from "./overview-kpi";
import { SalesTrend } from "./sales-trend";
import { LiveActivity } from "./live-activity";

type TabId = "overview" | "sales" | "live";

const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview KPI" },
  { id: "sales", label: "Sales Trend" },
  { id: "live", label: "Live Activity" },
];

const TAB_IDS = TABS.map((t) => t.id);

export function OwnerDashboardTabs({ data }: { data: OwnerDashboardView }) {
  const [tab, setTab] = useUrlTab<TabId>(TAB_IDS, "overview");

  return (
    <>
      <div className="flex gap-1 border-b border-gray-200 mt-4 mb-5 overflow-x-auto overflow-y-hidden whitespace-nowrap">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className="px-3 py-2 text-[13px] font-medium border-b-2 -mb-px transition"
            style={
              tab === t.id
                ? { borderColor: BRAND, color: BRAND }
                : { borderColor: "transparent", color: COLORS.gray500 }
            }
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "overview" && <OverviewKPI data={data.summary} />}
      {tab === "sales" &&
        (data.salesTrend ? (
          <SalesTrend data={data.salesTrend} />
        ) : (
          <div className="flex items-center justify-center h-48 text-[13px] text-gray-400">
            Data tren penjualan tidak tersedia.
          </div>
        ))}
      {tab === "live" && <LiveActivity />}
    </>
  );
}
