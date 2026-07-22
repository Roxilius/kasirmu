import "server-only";
import type { Transaction } from "@kasirmu/types";
import type { TransactionStats } from "../types";
import { MOCK_TRANSACTIONS } from "./_mock/transaction";
import { mockStore, setAll } from "@/server/mock-store";

const store = mockStore("owner:transaksi", () => ({ transactions: [...MOCK_TRANSACTIONS] }));
const transactions = store.transactions;

export interface TransactionQuery {
  outletId?: string;
  kasirId?: string;
  method?: string;
  status?: string;
  q?: string;
  from?: string; // "YYYY-MM-DD" inklusif
  to?: string; // "YYYY-MM-DD" inklusif
}

function matches(t: Transaction, query: TransactionQuery): boolean {
  if (query.outletId && t.outletId !== query.outletId) return false;
  if (query.kasirId && t.kasirId !== query.kasirId) return false;
  if (query.method && t.method !== query.method) return false;
  if (query.status && t.status !== query.status) return false;
  if (query.q) {
    const hay = `${t.code} ${t.kasirName} ${t.outletName}`.toLowerCase();
    if (!hay.includes(query.q.toLowerCase())) return false;
  }
  if (query.from && t.createdAt < `${query.from}T00:00:00.000Z`) return false;
  if (query.to && t.createdAt > `${query.to}T23:59:59.999Z`) return false;
  return true;
}

/** Semua transaksi (urut terbaru). Dipakai modul lain (keuangan, derive laporan/dashboard). */
export async function getTransactions(): Promise<Transaction[]> {
  return [...transactions].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Daftar transaksi terfilter, urut terbaru dulu. */
export async function queryTransactions(query: TransactionQuery = {}): Promise<Transaction[]> {
  return transactions
    .filter((t) => matches(t, query))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Agregat ringkas untuk header layar — atas himpunan yang sama dengan filter. */
export async function getTransactionStats(query: TransactionQuery = {}): Promise<TransactionStats> {
  const list = transactions.filter((t) => matches(t, query));
  return {
    count: list.length,
    totalOmzet: list.filter((t) => t.status !== "cancelled").reduce((s, t) => s + t.total, 0),
    pendingCancels: list.filter((t) => t.status === "cancel_requested").length,
  };
}

export async function getTransactionById(id: string): Promise<Transaction | null> {
  return transactions.find((t) => t.id === id) ?? null;
}

export async function approveCancel(id: string): Promise<Transaction | null> {
  const idx = transactions.findIndex((t) => t.id === id);
  if (idx === -1 || transactions[idx].status !== "cancel_requested") return null;
  const updated: Transaction = { ...transactions[idx], status: "cancelled" };
  setAll(
    transactions,
    transactions.map((t) => (t.id === id ? updated : t)),
  );
  return updated;
}

export async function rejectCancel(id: string): Promise<Transaction | null> {
  const idx = transactions.findIndex((t) => t.id === id);
  if (idx === -1 || transactions[idx].status !== "cancel_requested") return null;
  const updated: Transaction = { ...transactions[idx], status: "completed" };
  setAll(
    transactions,
    transactions.map((t) => (t.id === id ? updated : t)),
  );
  return updated;
}
