import "server-only";
import type { OwnerStats, PaketStats, PaymentStats, PendingActionStats } from "@kasirmu/types";
import { serverApiGet } from "@/server/server-client";

/**
 * Angka count/badge sidebar admin — DATA dari endpoint stats kontrak (bukan hardcode):
 * Users ← /admin/owners/stats (total), Subscriptions ← /admin/pending-actions/stats (total),
 * Paket ← /admin/paket/stats (totalPakets), Payments ← /admin/payments/stats (failedCount).
 * Mock BFF melayani sekarang; BE asli otomatis saat API_BASE_URL diisi.
 */
export interface SidebarCounts {
  users?: number;
  subscriptions?: number;
  paket?: number;
  payments?: number;
}

export async function getSidebarCounts(): Promise<SidebarCounts> {
  const [owners, pending, paket, payments] = await Promise.all([
    serverApiGet<OwnerStats>("/api/admin/owners/stats"),
    serverApiGet<PendingActionStats>("/api/admin/pending-actions/stats"),
    serverApiGet<PaketStats>("/api/admin/paket/stats"),
    serverApiGet<PaymentStats>("/api/admin/payments/stats"),
  ]);
  return {
    users: owners?.total,
    subscriptions: pending?.total,
    paket: paket?.totalPakets,
    payments: payments?.failedCount,
  };
}
