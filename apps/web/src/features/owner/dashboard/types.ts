import type { ActiveKasir } from "@/features/owner/kasir/types";
import type { OutletStatus } from "@kasirmu/types";
import type { StockAlertItem } from "@/features/owner/stok/types";
import type { LiveTransaction } from "@/features/owner/transaksi/types";

export interface DailyOmzetPoint {
  hour: string; // e.g. "08:00"
  omzet: number;
}

export interface WeeklyOmzetPoint {
  day: string; // e.g. "Sen"
  omzet: number;
  txn: number;
}

export interface TopProduct {
  rank: number;
  name: string;
  qty: number;
  revenue: number;
  /** Percentage change vs yesterday. Positive = up. */
  change: number;
}

export interface OutletStatusItem {
  id: string;
  name: string;
  status: OutletStatus;
  activeKasirs: number;
  todayTxn: number;
  todayOmzet: number;
  address: string;
}

export interface OwnerDashboardSummary {
  omzetToday: number;
  omzetYesterday: number;
  txnToday: number;
  txnYesterday: number;
  activeKasirCount: number;
  totalKasirCount: number;
  stockAlertCount: number;
  topProducts: TopProduct[];
  activeKasirs: ActiveKasir[];
  stockAlerts: StockAlertItem[];
  outlets: OutletStatusItem[];
  omzetHourly: DailyOmzetPoint[];
}

export interface OwnerSalesTrend {
  daily: WeeklyOmzetPoint[];
  topProducts: TopProduct[];
}

export interface OwnerLiveActivity {
  recentTransactions: LiveTransaction[];
  activeKasirs: ActiveKasir[];
}
