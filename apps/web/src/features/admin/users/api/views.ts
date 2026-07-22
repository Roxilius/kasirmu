import "server-only";
import type {
  BillingHistoryItem,
  Owner,
  Subscription,
  SubscriptionHistoryItem,
  Toko,
  UserActivityItem,
} from "@kasirmu/types";
import type { OwnerStats } from "@kasirmu/types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet } from "@/server/server-client";

/** Filter daftar Owner — diteruskan via URL (server-side). */
export interface UsersListFilter {
  page: number;
  size: number;
  paket?: string;
  status?: string;
  q?: string;
}

/** View model layar List Users — 1 halaman owner + statistik ringkas. */
export interface UsersListView {
  page: PageResponse<Owner>;
  stats: OwnerStats;
}

const EMPTY_STATS: OwnerStats = { total: 0, active: 0, trial: 0, suspendedOrPastDue: 0 };
const EMPTY_PAGE: PageResponse<Owner> = {
  content: [],
  metadata: {
    page: 0,
    size: 15,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
    empty: true,
  },
};

function buildOwnersQs(filter: UsersListFilter): string {
  const qs = new URLSearchParams();
  qs.set("page", String(filter.page));
  qs.set("size", String(filter.size));
  if (filter.paket) qs.set("paket", filter.paket);
  if (filter.status) qs.set("status", filter.status);
  if (filter.q) qs.set("q", filter.q);
  return qs.toString();
}

export async function getUsersListView(filter: UsersListFilter): Promise<UsersListView> {
  const [pageResp, stats] = await Promise.all([
    serverApiGet<PageResponse<Owner>>(`/api/admin/owners?${buildOwnersQs(filter)}`),
    serverApiGet<OwnerStats>(`/api/admin/owners/stats`),
  ]);
  return {
    page: pageResp ?? EMPTY_PAGE,
    stats: stats ?? EMPTY_STATS,
  };
}

export async function getOwnerForEdit(id: string): Promise<Owner | null> {
  return serverApiGet<Owner>(`/api/admin/owners/${id}`);
}

/**
 * View model layar Detail Owner — hasil agregasi beberapa resource backend
 * di lapisan BFF Next.js. Backend (Spring Boot) cukup menyediakan resource
 * granular; komposisi per-layar terjadi di sini.
 */
export interface OwnerDetailView {
  owner: Owner;
  tokos: Toko[];
  subscription: Subscription | null;
  billingHistory: BillingHistoryItem[];
  subscriptionHistory: SubscriptionHistoryItem[];
  activity: UserActivityItem[];
}

interface OwnerSubscriptionPayload {
  subscription: Subscription | null;
  billingHistory: BillingHistoryItem[];
}

export async function getOwnerDetailView(id: string): Promise<OwnerDetailView | null> {
  // Sub-resource hanya bergantung pada `id` (bukan hasil owner) → paralelkan semuanya.
  const [owner, tokos, subPayload, subscriptionHistory, activityPage] = await Promise.all([
    serverApiGet<Owner>(`/api/admin/owners/${id}`),
    serverApiGet<Toko[]>(`/api/admin/owners/${id}/tokos`),
    serverApiGet<OwnerSubscriptionPayload>(`/api/admin/owners/${id}/subscription`),
    serverApiGet<SubscriptionHistoryItem[]>(`/api/admin/owners/${id}/subscription-history`),
    serverApiGet<PageResponse<UserActivityItem>>(`/api/admin/owners/${id}/activity?size=50`),
  ]);
  if (!owner) return null;

  return {
    owner,
    tokos: tokos ?? [],
    subscription: subPayload?.subscription ?? null,
    billingHistory: subPayload?.billingHistory ?? [],
    subscriptionHistory: subscriptionHistory ?? [],
    activity: activityPage?.content ?? [],
  };
}
