import "server-only";
import type { DashboardSummary } from "@kasirmu/types";
import { serverApiGet } from "@/server/server-client";

/** View model layar Dashboard SaaS (admin) — ringkasan analitik agregat. */
export async function getAdminDashboardView(): Promise<DashboardSummary | null> {
  return serverApiGet<DashboardSummary>(`/api/admin/dashboard/summary`);
}
