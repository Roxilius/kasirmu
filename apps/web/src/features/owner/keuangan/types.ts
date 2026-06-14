import type { ExpenseCategory, Expense, OtherIncome } from "@kasirmu/types";

export interface ExpenseFormValues {
  category: ExpenseCategory;
  description: string;
  amount: number;
  date: string;
  outletId?: string;
}

export interface OtherIncomeFormValues {
  source: string;
  description: string;
  amount: number;
  date: string;
}

export interface PLLineItem {
  label: string;
  amount: number;
  isNegative?: boolean;
  isTotal?: boolean;
  isSeparator?: boolean;
}

export interface PLReport {
  period: string;
  startDate: string;
  endDate: string;
  omzetPenjualan: number;
  totalPendapatanLain: number;
  totalPendapatan: number;
  hpp: number;
  labaKotor: number;
  expensesByCategory: { category: ExpenseCategory; total: number }[];
  totalBeban: number;
  labaBersih: number;
  marginPersen: number;
}

export interface FinanceData {
  expenses: Expense[];
  incomes: OtherIncome[];
  pl: PLReport;
}

export interface FinanceFilter {
  mode: "month" | "range";
  year?: number;
  month?: number; // 1-12
  from?: string;
  to?: string;
}
