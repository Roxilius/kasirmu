import "server-only";
import type { DebtorSummary } from "../types";
import type { DebtorStats } from "../types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet } from "@/server/server-client";

export interface DebtorFilter {
  page: number;
  size: number;
}

export interface DebtorScreenView {
  debtors: PageResponse<DebtorSummary>;
  stats: DebtorStats;
}

const EMPTY_PAGE: PageResponse<DebtorSummary> = {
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
const EMPTY_STATS: DebtorStats = { totalPiutang: 0, count: 0 };

export async function getDebtorScreen(filter: DebtorFilter): Promise<DebtorScreenView> {
  const qs = new URLSearchParams({ page: String(filter.page), size: String(filter.size) });
  const [debtors, stats] = await Promise.all([
    serverApiGet<PageResponse<DebtorSummary>>(`/api/debtor?${qs}`),
    serverApiGet<DebtorStats>(`/api/debtor/stats`),
  ]);
  return { debtors: debtors ?? EMPTY_PAGE, stats: stats ?? EMPTY_STATS };
}
