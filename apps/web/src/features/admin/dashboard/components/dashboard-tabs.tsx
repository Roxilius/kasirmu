"use client";

import { COLORS, BRAND } from "@/shared/lib/theme";
import { useUrlTab } from "@/shared/hooks/use-url-tab";
import type { DashboardSummary } from "@kasirmu/types";
import { DashGrowth } from "./dash-growth";
import { DashOverview } from "./dash-overview";
import { DashRevenue } from "./dash-revenue";

type TabId = "overview" | "revenue" | "growth";

const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "revenue", label: "Revenue Analytics" },
  { id: "growth", label: "Growth & Churn" },
];

const TAB_IDS = TABS.map((t) => t.id);

export function DashboardTabs({ summary }: { summary: DashboardSummary }) {
  const [tab, setTab] = useUrlTab<TabId>(TAB_IDS, "overview");

  return (
    <>
      <div className="flex gap-1 border-b border-gray-200 mt-4 mb-5 overflow-x-auto whitespace-nowrap">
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
      {tab === "overview" && <DashOverview summary={summary} />}
      {tab === "revenue" && <DashRevenue summary={summary} />}
      {tab === "growth" && <DashGrowth summary={summary} />}
    </>
  );
}
