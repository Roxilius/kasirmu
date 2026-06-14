import "server-only";
import type { OwnerDashboardSummary, OwnerSalesTrend } from "@/features/owner/dashboard/types";
import { serverApiGet } from "@/server/server-client";

/**
 * View model layar Owner Dashboard — ringkasan KPI + tren penjualan.
 * Live activity tetap di-fetch client (polling 30s), initial value tidak diperlukan di sini.
 */
export interface OwnerDashboardView {
  summary: OwnerDashboardSummary;
  salesTrend: OwnerSalesTrend | null;
}

export async function getOwnerDashboardView(): Promise<OwnerDashboardView | null> {
  const [summary, salesTrend] = await Promise.all([
    serverApiGet<OwnerDashboardSummary>(`/api/dashboard/summary`),
    serverApiGet<OwnerSalesTrend>(`/api/dashboard/sales-trend`),
  ]);
  if (!summary) return null;
  return { summary, salesTrend };
}
