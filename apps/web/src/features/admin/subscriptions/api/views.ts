import "server-only";
import type {
  BillingHistoryItem,
  ChangeLogItem,
  PendingAction,
  PendingActionType,
  Subscription,
  SubscriptionStats,
  PendingActionStats,
} from "@kasirmu/types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet } from "@/server/server-client";

const EMPTY_SUB_STATS: SubscriptionStats = {
  active: 0,
  trial: 0,
  pastDue: 0,
  cancelled: 0,
  mrrTotal: 0,
};
const EMPTY_PENDING_STATS: PendingActionStats = {
  total: 0,
  highPriority: 0,
  avgAgeDays: 0,
  outstandingAmount: 0,
};

/** Filter daftar Subscription — diteruskan via URL (server-side). */
export interface SubscriptionsListFilter {
  page: number;
  size: number;
  status?: string;
  paket?: string;
  cycle?: string;
  q?: string;
}

/** View model layar List Subscriptions — 1 halaman subscription + statistik + jumlah pending (badge). */
export interface SubscriptionsListView {
  page: PageResponse<Subscription>;
  subStats: SubscriptionStats;
  pendingTotal: number;
}

const EMPTY_SUB_PAGE: PageResponse<Subscription> = {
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

function buildSubsQs(filter: SubscriptionsListFilter): string {
  const qs = new URLSearchParams();
  qs.set("page", String(filter.page));
  qs.set("size", String(filter.size));
  if (filter.status) qs.set("status", filter.status);
  if (filter.paket) qs.set("paket", filter.paket);
  if (filter.cycle) qs.set("cycle", filter.cycle);
  if (filter.q) qs.set("q", filter.q);
  return qs.toString();
}

export async function getSubscriptionsListView(
  filter: SubscriptionsListFilter,
): Promise<SubscriptionsListView> {
  const [subsPage, subStats, pendingStats] = await Promise.all([
    serverApiGet<PageResponse<Subscription>>(`/api/admin/subscriptions?${buildSubsQs(filter)}`),
    serverApiGet<SubscriptionStats>(`/api/admin/subscriptions/stats`),
    serverApiGet<PendingActionStats>(`/api/admin/pending-actions/stats`),
  ]);
  return {
    page: subsPage ?? EMPTY_SUB_PAGE,
    subStats: subStats ?? EMPTY_SUB_STATS,
    pendingTotal: pendingStats?.total ?? 0,
  };
}

/** Filter antrian Pending Action — diteruskan via URL (server-side). */
export interface PendingQueueFilter {
  type?: PendingActionType;
  sort?: string; // "priority" | "age_oldest" | "age_newest"
}

/** View model layar Pending Action Queue — aksi tersaring + jumlah per-tipe (badge) + statistik. */
export interface PendingQueueView {
  actions: PendingAction[];
  counts: Record<string, number>;
  total: number;
  pendingStats: PendingActionStats;
  subsTotal: number;
}

const PRIORITY_RANK: Record<string, number> = { high: 0, medium: 1, low: 2 };

function sortPendingActions(actions: PendingAction[], sort?: string): PendingAction[] {
  const sorted = [...actions];
  if (sort === "age_oldest") {
    sorted.sort((a, b) => Date.parse(a.requestedAt) - Date.parse(b.requestedAt));
  } else if (sort === "age_newest") {
    sorted.sort((a, b) => Date.parse(b.requestedAt) - Date.parse(a.requestedAt));
  } else {
    // default: priority (high → low), lalu yang terlama dulu
    sorted.sort(
      (a, b) =>
        (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9) ||
        Date.parse(a.requestedAt) - Date.parse(b.requestedAt),
    );
  }
  return sorted;
}

/**
 * Komposisi layar antrian di lapisan BFF: ambil seluruh pending sekali, hitung
 * jumlah per-tipe (untuk badge tetap akurat), lalu saring per `type` & urutkan
 * per `sort` sesuai filter URL. Backend hanya menyediakan resource granular.
 */
export async function getPendingQueueView(filter: PendingQueueFilter): Promise<PendingQueueView> {
  const [pendingPage, pendingStats, subsHead] = await Promise.all([
    serverApiGet<PageResponse<PendingAction>>(`/api/admin/pending-actions?size=200`),
    serverApiGet<PendingActionStats>(`/api/admin/pending-actions/stats`),
    serverApiGet<PageResponse<Subscription>>(`/api/admin/subscriptions?size=1`),
  ]);

  const all = pendingPage?.content ?? [];
  const counts = all.reduce<Record<string, number>>((acc, p) => {
    acc[p.type] = (acc[p.type] ?? 0) + 1;
    return acc;
  }, {});

  const scoped = filter.type ? all.filter((p) => p.type === filter.type) : all;
  const actions = sortPendingActions(scoped, filter.sort);

  return {
    actions,
    counts,
    total: all.length,
    pendingStats: pendingStats ?? EMPTY_PENDING_STATS,
    subsTotal: subsHead?.metadata.totalElements ?? 0,
  };
}

/** View model layar Detail Subscription — agregasi resource backend di lapisan BFF. */
export interface SubscriptionDetailView {
  subscription: Subscription;
  billing: BillingHistoryItem[];
  changes: ChangeLogItem[];
  pendingActions: PendingAction[];
}

export async function getSubscriptionDetailView(
  id: string,
): Promise<SubscriptionDetailView | null> {
  const subscription = await serverApiGet<Subscription>(`/api/admin/subscriptions/${id}`);
  if (!subscription) return null;

  const [billing, changes, pendingActions] = await Promise.all([
    serverApiGet<BillingHistoryItem[]>(`/api/admin/subscriptions/${id}/billing-history`),
    serverApiGet<ChangeLogItem[]>(`/api/admin/subscriptions/${id}/change-log`),
    serverApiGet<PendingAction[]>(`/api/admin/subscriptions/${id}/pending-actions`),
  ]);

  return {
    subscription,
    billing: billing ?? [],
    changes: changes ?? [],
    pendingActions: pendingActions ?? [],
  };
}
