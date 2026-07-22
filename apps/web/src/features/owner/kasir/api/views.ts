import "server-only";
import type { Paket, Kasir, Shift, Outlet } from "@kasirmu/types";
import type { KasirStats } from "../types";
import type { ShiftStats } from "../types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet } from "@/server/server-client";

export interface KasirFilter {
  tab: "kasir" | "shift";
  stab: "active" | "history";
  page: number;
  size: number;
}

/** View model layar Manajemen Kasir — tab kasir / shift, hanya tab aktif yang dimuat. */
export interface KasirScreenView {
  filter: KasirFilter;
  outlets: Outlet[];
  kasirs: PageResponse<Kasir> | null;
  kasirStats: KasirStats | null;
  shifts: PageResponse<Shift> | null;
  shiftStats: ShiftStats | null;
  /** Paket aktif (base DTO dari BE/mock) untuk banner limit kasir; null bila tak tersedia. */
  activePaket: Paket | null;
}

export async function getKasirScreen(filter: KasirFilter): Promise<KasirScreenView> {
  if (filter.tab === "shift") {
    const status = filter.stab === "history" ? "closed" : "active";
    const qs = new URLSearchParams({
      page: String(filter.page),
      size: String(filter.size),
      status,
    });
    const [shifts, shiftStats] = await Promise.all([
      serverApiGet<PageResponse<Shift>>(`/api/shifts?${qs}`),
      serverApiGet<ShiftStats>(`/api/shifts/stats`),
    ]);
    return {
      filter,
      outlets: [],
      kasirs: null,
      kasirStats: null,
      shifts: shifts ?? null,
      shiftStats: shiftStats ?? null,
      activePaket: null,
    };
  }

  const qs = new URLSearchParams({ page: String(filter.page), size: String(filter.size) });
  const [kasirs, kasirStats, outlets, activePaket] = await Promise.all([
    serverApiGet<PageResponse<Kasir>>(`/api/kasirs?${qs}`),
    serverApiGet<KasirStats>(`/api/kasirs/stats`),
    serverApiGet<Outlet[]>(`/api/outlets/options`),
    serverApiGet<Paket>(`/api/subscription/active-paket`),
  ]);
  return {
    filter,
    outlets: outlets ?? [],
    kasirs: kasirs ?? null,
    kasirStats: kasirStats ?? null,
    shifts: null,
    shiftStats: null,
    activePaket,
  };
}
