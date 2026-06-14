import "server-only";
import type { FeatureDefinition, Paket, PaketStats } from "@kasirmu/types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet } from "@/server/server-client";

const EMPTY_STATS: PaketStats = {
  totalPakets: 0,
  totalSubscribers: 0,
  mrrTotal: 0,
  mostPopularId: "",
};

/** View model layar Paket & Pricing (daftar paket + katalog fitur + statistik). */
export interface PaketScreenView {
  pakets: Paket[];
  features: FeatureDefinition[];
  stats: PaketStats;
}

export async function getPaketScreen(): Promise<PaketScreenView> {
  const [paketPage, featurePage, stats] = await Promise.all([
    serverApiGet<PageResponse<Paket>>(`/api/admin/paket?size=100`),
    serverApiGet<PageResponse<FeatureDefinition>>(`/api/admin/paket/features?size=200`),
    serverApiGet<PaketStats>(`/api/admin/paket/stats`),
  ]);
  return {
    pakets: paketPage?.content ?? [],
    features: featurePage?.content ?? [],
    stats: stats ?? EMPTY_STATS,
  };
}

/** Data form paket (tambah/edit): paket terkait (bila edit) + katalog fitur. */
export interface PaketFormView {
  paket: Paket | null;
  features: FeatureDefinition[];
}

export async function getPaketFormData(id?: string): Promise<PaketFormView> {
  const [paket, featurePage] = await Promise.all([
    id ? serverApiGet<Paket>(`/api/admin/paket/${id}`) : Promise.resolve(null),
    serverApiGet<PageResponse<FeatureDefinition>>(`/api/admin/paket/features?size=200`),
  ]);
  return { paket: paket ?? null, features: featurePage?.content ?? [] };
}
