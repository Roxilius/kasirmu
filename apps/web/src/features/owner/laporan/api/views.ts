import "server-only";
import type { LaporanData, LaporanFilter } from "@/features/owner/laporan/types";
import { serverApiGet } from "@/server/server-client";

export type { LaporanFilter };

export interface LaporanScreenView {
  filter: LaporanFilter;
  data: LaporanData | null;
}

export async function getLaporanScreen(filter: LaporanFilter): Promise<LaporanScreenView> {
  const qs = new URLSearchParams();
  if (filter.periodDays) qs.set("periodDays", String(filter.periodDays));
  if (filter.from) qs.set("from", filter.from);
  if (filter.to) qs.set("to", filter.to);
  const data = await serverApiGet<LaporanData>(`/api/laporan?${qs}`);
  return { filter, data };
}
