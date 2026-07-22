import "server-only";
import type { Paket, Outlet } from "@kasirmu/types";
import type { OutletStats } from "../types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet } from "@/server/server-client";

export interface OutletFilter {
  page: number;
  size: number;
}

export interface OutletScreenView {
  outlets: PageResponse<Outlet>;
  stats: OutletStats;
  /** Paket aktif (base DTO dari BE/mock) untuk banner limit outlet; null bila tak tersedia. */
  activePaket: Paket | null;
}

const EMPTY_PAGE: PageResponse<Outlet> = {
  content: [],
  metadata: {
    page: 0,
    size: 6,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
    empty: true,
  },
};
const EMPTY_STATS: OutletStats = { total: 0, activeCount: 0, lockedCount: 0 };

export async function getOutletScreen(filter: OutletFilter): Promise<OutletScreenView> {
  const qs = new URLSearchParams({ page: String(filter.page), size: String(filter.size) });
  const [outlets, stats, activePaket] = await Promise.all([
    serverApiGet<PageResponse<Outlet>>(`/api/outlets?${qs}`),
    serverApiGet<OutletStats>(`/api/outlets/stats`),
    serverApiGet<Paket>(`/api/subscription/active-paket`),
  ]);
  return { outlets: outlets ?? EMPTY_PAGE, stats: stats ?? EMPTY_STATS, activePaket };
}
