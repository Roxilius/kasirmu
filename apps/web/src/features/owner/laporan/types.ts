import type { StockEntry } from "@kasirmu/types";

// `periodDays` (e.g. 7/30/90/365) selects a trailing window ending today.
// `from`/`to` select an explicit inclusive date range and take precedence.
export interface LaporanFilter {
  periodDays?: number;
  from?: string;
  to?: string;
}

export interface LaporanData {
  omzetHarian:    { day: string; date: string; omzet: number; txn: number }[];
  omzetMingguan:  { week: string; omzet: number; txn: number }[];
  omzetBulanan:   { month: string; omzet: number; txn: number }[];
  topProducts:    {
    rank: number;
    name: string;
    sku: string;
    category: string;
    qtySold: number;
    revenue: number;
    avgPrice: number;
  }[];
  stockReport:    StockEntry[];
  kasirPerformance: {
    kasirId: string;
    name: string;
    avatar: string;
    avatarBg: string;
    outlet: string;
    txnCount: number;
    omzet: number;
    avgPerTxn: number;
    shiftCount: number;
    cancelCount: number;
  }[];
}
