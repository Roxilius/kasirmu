import "server-only";
import type { Transaction, Outlet } from "@kasirmu/types";
import type { TransactionStats } from "../types";
import type { KasirOption } from "@/features/owner/kasir/types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet } from "@/server/server-client";

export interface TransaksiFilter {
  page: number;
  size: number;
  outletId?: string;
  kasirId?: string;
  method?: string;
  status?: string;
  q?: string;
  from?: string;
  to?: string;
}

/** View model layar Transaksi — 1 halaman transaksi + agregat + opsi filter. */
export interface TransaksiScreenView {
  page: PageResponse<Transaction>;
  stats: TransactionStats;
  outlets: Outlet[];
  kasirs: KasirOption[];
}

const EMPTY_PAGE: PageResponse<Transaction> = {
  content: [],
  metadata: {
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
    empty: true,
  },
};
const EMPTY_STATS: TransactionStats = { count: 0, totalOmzet: 0, pendingCancels: 0 };

function buildQs(filter: TransaksiFilter): string {
  const qs = new URLSearchParams();
  qs.set("page", String(filter.page));
  qs.set("size", String(filter.size));
  if (filter.outletId) qs.set("outletId", filter.outletId);
  if (filter.kasirId) qs.set("kasirId", filter.kasirId);
  if (filter.method) qs.set("method", filter.method);
  if (filter.status) qs.set("status", filter.status);
  if (filter.q) qs.set("q", filter.q);
  if (filter.from) qs.set("from", filter.from);
  if (filter.to) qs.set("to", filter.to);
  return qs.toString();
}

export async function getTransaksiScreen(filter: TransaksiFilter): Promise<TransaksiScreenView> {
  const qs = buildQs(filter);
  const [page, stats, outlets, kasirs] = await Promise.all([
    serverApiGet<PageResponse<Transaction>>(`/api/transactions?${qs}`),
    serverApiGet<TransactionStats>(`/api/transactions/stats?${qs}`),
    serverApiGet<Outlet[]>(`/api/outlets/options`),
    serverApiGet<KasirOption[]>(`/api/kasirs/options`),
  ]);
  return {
    page: page ?? EMPTY_PAGE,
    stats: stats ?? EMPTY_STATS,
    outlets: outlets ?? [],
    kasirs: kasirs ?? [],
  };
}
