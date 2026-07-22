import "server-only";
import type {
  PlatformInvoice as Invoice,
  PaymentTransaction,
  Refund,
  PaymentStats,
} from "@kasirmu/types";
import { MOCK_INVOICES, MOCK_PAYMENT_TRANSACTIONS, MOCK_REFUNDS } from "./_mock/payments";
import { mockStore, setAll } from "@/server/mock-store";

const store = mockStore("admin:payments", () => ({
  transactions: [...MOCK_PAYMENT_TRANSACTIONS],
  refunds: [...MOCK_REFUNDS],
}));
const transactions = store.transactions;
const refunds = store.refunds;
const invoices: Invoice[] = [...MOCK_INVOICES];

export async function getPaymentTransactions(): Promise<PaymentTransaction[]> {
  return transactions;
}

export async function getFailedPayments(): Promise<PaymentTransaction[]> {
  return transactions.filter((p) => p.status === "failed");
}

export async function getInvoices(): Promise<Invoice[]> {
  return invoices;
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  return invoices.find((i) => i.id === id) ?? null;
}

export async function getPaymentByInvoiceId(invoiceId: string): Promise<PaymentTransaction | null> {
  return transactions.find((p) => p.invoiceId === invoiceId) ?? null;
}

export async function getRefundsByInvoiceId(invoiceId: string): Promise<Refund[]> {
  return refunds.filter((r) => r.invoiceId === invoiceId);
}

export async function getPaymentStats(): Promise<PaymentStats> {
  const succeededCount = transactions.filter((p) => p.status === "succeeded").length;
  const failedCount = transactions.filter((p) => p.status === "failed").length;
  const refundedCount = transactions.filter(
    (p) => p.status === "refunded" || p.status === "partially_refunded",
  ).length;
  const pendingCount = transactions.filter((p) => p.status === "pending").length;
  const netRevenue = transactions.reduce((s, p) => {
    if (p.status === "succeeded") return s + p.amount;
    if (p.status === "partially_refunded") return s + p.amount - (p.refundedAmount ?? 0);
    return s;
  }, 0);
  const failedAmount = transactions
    .filter((p) => p.status === "failed")
    .reduce((s, p) => s + p.amount, 0);
  const refundedAmount = transactions.reduce((s, p) => s + (p.refundedAmount ?? 0), 0);
  return {
    totalTx: transactions.length,
    succeededCount,
    failedCount,
    refundedCount,
    pendingCount,
    netRevenue,
    failedAmount,
    refundedAmount,
  };
}

export async function retryPaymentCharge(paymentId: string): Promise<{ ok: boolean }> {
  const idx = transactions.findIndex((p) => p.id === paymentId);
  if (idx === -1) return { ok: false };
  setAll(
    transactions,
    transactions.map((p) =>
      p.id === paymentId
        ? { ...p, status: "pending" as const, attempts: (p.attempts ?? 0) + 1 }
        : p,
    ),
  );
  return { ok: true };
}

export interface RefundInput {
  invoiceId: string;
  paymentId: string;
  amount: number;
  reason: string;
}

export async function createRefund(input: RefundInput): Promise<Refund> {
  const now = new Date().toLocaleString("id-ID");
  const refund: Refund = {
    id: crypto.randomUUID(),
    refundNo: `RFD-${Date.now()}`,
    paymentId: input.paymentId,
    invoiceId: input.invoiceId,
    amount: input.amount,
    reason: input.reason,
    status: "pending",
    requestedBy: "Admin Pusat",
    requestedAt: now,
  };
  setAll(refunds, [...refunds, refund]);
  return refund;
}
