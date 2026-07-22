import "server-only";
import type { FinanceData } from "../types";
import type { FinanceFilter } from "../types";
import { serverApiGet } from "@/server/server-client";

export type KeuanganFilter = FinanceFilter;

export interface KeuanganScreenView {
  filter: KeuanganFilter;
  data: FinanceData;
}

const EMPTY: FinanceData = {
  expenses: [],
  incomes: [],
  pl: {
    period: "",
    startDate: "",
    endDate: "",
    omzetPenjualan: 0,
    totalPendapatanLain: 0,
    totalPendapatan: 0,
    hpp: 0,
    labaKotor: 0,
    expensesByCategory: [],
    totalBeban: 0,
    labaBersih: 0,
    marginPersen: 0,
  },
};

export async function getKeuanganScreen(filter: KeuanganFilter): Promise<KeuanganScreenView> {
  const qs = new URLSearchParams();
  qs.set("mode", filter.mode);
  if (filter.mode === "month") {
    if (filter.year) qs.set("year", String(filter.year));
    if (filter.month) qs.set("month", String(filter.month));
  } else {
    if (filter.from) qs.set("from", filter.from);
    if (filter.to) qs.set("to", filter.to);
  }
  const data = await serverApiGet<FinanceData>(`/api/finance?${qs}`);
  return { filter, data: data ?? EMPTY };
}
