// NOT server-only — used by both Server Components and API route handlers.
import type { OwnerDashboardSummary, OwnerLiveActivity, OwnerSalesTrend } from "../types";
import { DASHBOARD_SUMMARY, LIVE_ACTIVITY, SALES_TREND } from "./_mock/dashboard";

export async function getOwnerDashboardSummary(): Promise<OwnerDashboardSummary> {
  return DASHBOARD_SUMMARY;
}

export async function getOwnerSalesTrend(): Promise<OwnerSalesTrend> {
  return SALES_TREND;
}

export async function getOwnerLiveActivity(): Promise<OwnerLiveActivity> {
  return LIVE_ACTIVITY;
}
