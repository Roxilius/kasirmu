import "server-only";
import { EXPENSE_CATEGORIES } from "@kasirmu/constants";
import type { Expense, OtherIncome } from "@kasirmu/types";
import type {
  ExpenseFormValues,
  FinanceData,
  OtherIncomeFormValues,
  PLReport,
  FinanceFilter,
} from "../types";
import { MOCK_EXPENSES, MOCK_OTHER_INCOMES } from "./_mock/finance";
import { getTransactions } from "@/features/owner/transaksi/api/service";
import { mockStore, setAll } from "@/server/mock-store";

const store = mockStore("owner:keuangan", () => ({
  expenses: [...MOCK_EXPENSES],
  otherIncomes: [...MOCK_OTHER_INCOMES],
}));
const expenses = store.expenses;
const otherIncomes = store.otherIncomes;

// ── Utilities ────────────────────────────────────────────────

/** Rentang tanggal [start,end] (YYYY-MM-DD) + label dari filter periode. */
function financeBounds(filter: FinanceFilter): { start: string; end: string; label: string } {
  if (filter.mode === "range") {
    const start = filter.from || "0000-01-01";
    const end = filter.to || "9999-12-31";
    const label = filter.from && filter.to ? `${filter.from} s/d ${filter.to}` : "Semua periode";
    return { start, end, label };
  }
  const now = new Date();
  const year = filter.year ?? now.getFullYear();
  const month = (filter.month ?? now.getMonth() + 1) - 1; // 0-11
  const start = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month + 1, 0).getDate();
  const end = `${year}-${String(month + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  const label = new Date(year, month, 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
  return { start, end, label };
}

function dateOf(iso: string) {
  return iso.slice(0, 10);
}

/** Agregat keuangan untuk satu periode: pengeluaran + pendapatan lain (terfilter) + laba rugi. */
export async function getFinanceData(filter: FinanceFilter): Promise<FinanceData> {
  const { start, end, label } = financeBounds(filter);
  const allExpenses = await getExpenses();
  const allIncomes = await getOtherIncomes();
  return {
    expenses: allExpenses.filter((e) => e.date >= start && e.date <= end),
    incomes: allIncomes.filter((i) => i.date >= start && i.date <= end),
    pl: await generatePLReport(start, end, label),
  };
}

// ── Expenses ─────────────────────────────────────────────────

export async function getExpenses(): Promise<Expense[]> {
  return [...expenses].sort((a, b) => b.date.localeCompare(a.date));
}

export async function createExpense(data: ExpenseFormValues): Promise<Expense> {
  const expense: Expense = {
    ...data,
    amount: Number(data.amount),
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  setAll(expenses, [expense, ...expenses]);
  return expense;
}

export async function updateExpense(
  id: string,
  data: Partial<ExpenseFormValues>,
): Promise<Expense | null> {
  const idx = expenses.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  const updated = {
    ...expenses[idx],
    ...data,
    ...(data.amount !== undefined && { amount: Number(data.amount) }),
  };
  setAll(
    expenses,
    expenses.map((e) => (e.id === id ? updated : e)),
  );
  return updated;
}

export async function deleteExpense(id: string): Promise<boolean> {
  const before = expenses.length;
  setAll(
    expenses,
    expenses.filter((e) => e.id !== id),
  );
  return expenses.length < before;
}

// ── Other Income ─────────────────────────────────────────────

export async function getOtherIncomes(): Promise<OtherIncome[]> {
  return [...otherIncomes].sort((a, b) => b.date.localeCompare(a.date));
}

export async function createOtherIncome(data: OtherIncomeFormValues): Promise<OtherIncome> {
  const income: OtherIncome = {
    ...data,
    amount: Number(data.amount),
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  setAll(otherIncomes, [income, ...otherIncomes]);
  return income;
}

export async function updateOtherIncome(
  id: string,
  data: Partial<OtherIncomeFormValues>,
): Promise<OtherIncome | null> {
  const idx = otherIncomes.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  const updated = {
    ...otherIncomes[idx],
    ...data,
    ...(data.amount !== undefined && { amount: Number(data.amount) }),
  };
  setAll(
    otherIncomes,
    otherIncomes.map((i) => (i.id === id ? updated : i)),
  );
  return updated;
}

export async function deleteOtherIncome(id: string): Promise<boolean> {
  const before = otherIncomes.length;
  setAll(
    otherIncomes,
    otherIncomes.filter((i) => i.id !== id),
  );
  return otherIncomes.length < before;
}

// ── P&L Auto-Generate ────────────────────────────────────────
// HPP is estimated at 42% of sales revenue (no actual COGS data in mock).

export async function generatePLReport(
  start: string,
  end: string,
  label: string,
): Promise<PLReport> {
  // Sales from transactions
  const allTxns = await getTransactions();
  const periodTxns = allTxns.filter(
    (t) => t.status !== "cancelled" && dateOf(t.createdAt) >= start && dateOf(t.createdAt) <= end,
  );
  const omzetPenjualan = periodTxns.reduce((s, t) => s + t.total, 0);
  const hpp = periodTxns.reduce(
    (s, t) => s + t.items.reduce((si, item) => si + (item.hargaBeli ?? 0) * item.qty, 0),
    0,
  );
  const labaKotor = omzetPenjualan - hpp;

  // Other income
  const periodIncomes = otherIncomes.filter((i) => i.date >= start && i.date <= end);
  const totalPendapatanLain = periodIncomes.reduce((s, i) => s + i.amount, 0);
  const totalPendapatan = omzetPenjualan + totalPendapatanLain;

  // Expenses
  const periodExpenses = expenses.filter((e) => e.date >= start && e.date <= end);
  const expensesByCategory = EXPENSE_CATEGORIES.map((category) => ({
    category,
    total: periodExpenses.filter((e) => e.category === category).reduce((s, e) => s + e.amount, 0),
  })).filter((ec) => ec.total > 0);
  const totalBeban = periodExpenses.reduce((s, e) => s + e.amount, 0);

  const labaBersih = labaKotor + totalPendapatanLain - totalBeban;
  const marginPersen =
    totalPendapatan > 0 ? Math.round((labaBersih / totalPendapatan) * 1000) / 10 : 0;

  return {
    period: label,
    startDate: start,
    endDate: end,
    omzetPenjualan,
    totalPendapatanLain,
    totalPendapatan,
    hpp,
    labaKotor,
    expensesByCategory,
    totalBeban,
    labaBersih,
    marginPersen,
  };
}
