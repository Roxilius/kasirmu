import "server-only";
import type { FailureReason, PlatformInvoice as Invoice, PaymentTransaction, Refund, PaymentStats } from "@kasirmu/types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet } from "@/server/server-client";

const EMPTY_PAYMENT_STATS: PaymentStats = {
  totalTx: 0,
  succeededCount: 0,
  failedCount: 0,
  refundedCount: 0,
  pendingCount: 0,
  netRevenue: 0,
  failedAmount: 0,
  refundedAmount: 0,
};

/** Filter daftar Payment — diteruskan via URL (server-side). */
export interface PaymentsListFilter {
  page: number;
  size: number;
  status?: string;
  method?: string;
  q?: string;
}

/** View model layar Payment Log (1 halaman transaksi + statistik). */
export interface PaymentsScreenView {
  page: PageResponse<PaymentTransaction>;
  stats: PaymentStats;
}

const EMPTY_PAYMENT_PAGE: PageResponse<PaymentTransaction> = {
  content: [],
  metadata: { page: 0, size: 15, totalElements: 0, totalPages: 0, first: true, last: true, empty: true },
};

function buildPaymentsQs(filter: PaymentsListFilter): string {
  const qs = new URLSearchParams();
  qs.set("page", String(filter.page));
  qs.set("size", String(filter.size));
  if (filter.status) qs.set("status", filter.status);
  if (filter.method) qs.set("method", filter.method);
  if (filter.q)      qs.set("q", filter.q);
  return qs.toString();
}

export async function getPaymentsScreen(filter: PaymentsListFilter): Promise<PaymentsScreenView> {
  const [txPage, stats] = await Promise.all([
    serverApiGet<PageResponse<PaymentTransaction>>(`/api/admin/payments?${buildPaymentsQs(filter)}`),
    serverApiGet<PaymentStats>(`/api/admin/payments/stats`),
  ]);
  return { page: txPage ?? EMPTY_PAYMENT_PAGE, stats: stats ?? EMPTY_PAYMENT_STATS };
}

/** Filter antrian Failed Payment — diteruskan via URL (server-side). */
export interface FailedQueueFilter {
  reason?: FailureReason;
}

/** View model layar Failed Payment Queue — transaksi gagal tersaring + badge per-alasan + agregat. */
export interface FailedQueueView {
  failed: PaymentTransaction[];          // tersaring (by reason) untuk daftar
  counts: Record<string, number>;        // jumlah per-alasan dari data penuh (badge)
  totalFailed: number;                   // jumlah gagal penuh
  totalFailedAmount: number;             // agregat dari data penuh
  totalAttempts: number;                 // agregat dari data penuh
  stats: PaymentStats;
  totalTx: number;                       // untuk badge tab Payment Log
}

/**
 * Komposisi layar antrian gagal di lapisan BFF: ambil seluruh transaksi gagal
 * sekali, hitung jumlah + agregat per-alasan (badge/stat tetap akurat), lalu
 * saring per `reason` sesuai filter URL.
 */
export async function getFailedQueueView(filter: FailedQueueFilter): Promise<FailedQueueView> {
  const [failedPage, allHead, stats] = await Promise.all([
    serverApiGet<PageResponse<PaymentTransaction>>(`/api/admin/payments/failed?size=200`),
    serverApiGet<PageResponse<PaymentTransaction>>(`/api/admin/payments?size=1`),
    serverApiGet<PaymentStats>(`/api/admin/payments/stats`),
  ]);

  const all = failedPage?.content ?? [];
  const counts = all.reduce<Record<string, number>>((acc, p) => {
    if (p.failureReason) acc[p.failureReason] = (acc[p.failureReason] ?? 0) + 1;
    return acc;
  }, {});
  const totalFailedAmount = all.reduce((s, p) => s + p.amount, 0);
  const totalAttempts = all.reduce((s, p) => s + p.attempts, 0);

  const failed = filter.reason ? all.filter((p) => p.failureReason === filter.reason) : all;

  return {
    failed,
    counts,
    totalFailed: all.length,
    totalFailedAmount,
    totalAttempts,
    stats: stats ?? EMPTY_PAYMENT_STATS,
    totalTx: allHead?.metadata.totalElements ?? 0,
  };
}

/** View model layar Detail Invoice — agregasi resource backend di lapisan BFF. */
export interface InvoiceDetailView {
  invoice: Invoice;
  payment: PaymentTransaction | null;
  refunds: Refund[];
}

export async function getInvoiceDetailView(id: string): Promise<InvoiceDetailView | null> {
  const invoice = await serverApiGet<Invoice>(`/api/admin/invoices/${id}`);
  if (!invoice) return null;

  const [payment, refunds] = await Promise.all([
    serverApiGet<PaymentTransaction>(`/api/admin/invoices/${id}/payment`),
    serverApiGet<Refund[]>(`/api/admin/invoices/${id}/refunds`),
  ]);

  return { invoice, payment: payment ?? null, refunds: refunds ?? [] };
}
