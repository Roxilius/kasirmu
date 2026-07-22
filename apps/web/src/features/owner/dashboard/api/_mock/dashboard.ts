import { COLORS } from "@/shared/lib/theme";
import type {
  DailyOmzetPoint,
  OutletStatusItem,
  OwnerDashboardSummary,
  OwnerLiveActivity,
  OwnerSalesTrend,
  TopProduct,
  WeeklyOmzetPoint,
} from "@/features/owner/dashboard/types";
import type { ActiveKasir } from "@/features/owner/kasir/types";
import type { LiveTransaction } from "@/features/owner/transaksi/types";
import type { StockAlertItem } from "@/features/owner/stok/types";
import {
  ID_KASIR_AHMAD,
  ID_KASIR_RIZKY,
  ID_KASIR_SITI,
  ID_OUTLET_MENTENG,
  ID_OUTLET_TEBET,
} from "@/features/owner/shared/_ids";

// ---- Shared sub-data ----

const TOP_PRODUCTS: TopProduct[] = [
  { rank: 1, name: "Kopi Susu Gula Aren", qty: 84, revenue: 1_260_000, change: 12 },
  { rank: 2, name: "Es Teh Manis", qty: 72, revenue: 720_000, change: 5 },
  { rank: 3, name: "Nasi Goreng Spesial", qty: 41, revenue: 1_025_000, change: -3 },
  { rank: 4, name: "Roti Bakar Coklat", qty: 38, revenue: 570_000, change: 8 },
  { rank: 5, name: "Mie Goreng Seafood", qty: 29, revenue: 870_000, change: -8 },
];

const ACTIVE_KASIRS: ActiveKasir[] = [
  {
    id: ID_KASIR_AHMAD,
    name: "Ahmad Fauzi",
    outlet: "Outlet Pusat - Menteng",
    shiftStart: "08:00",
    txnCount: 18,
    omzet: 1_640_000,
    status: "active",
    avatar: "AF",
    avatarBg: COLORS.green100,
  },
  {
    id: ID_KASIR_SITI,
    name: "Siti Rahayu",
    outlet: "Outlet Pusat - Menteng",
    shiftStart: "08:00",
    txnCount: 14,
    omzet: 1_140_000,
    status: "active",
    avatar: "SR",
    avatarBg: COLORS.amber100,
  },
  {
    id: ID_KASIR_RIZKY,
    name: "Rizky Pratama",
    outlet: "Outlet Cabang - Tebet",
    shiftStart: "09:00",
    txnCount: 9,
    omzet: 890_000,
    status: "break",
    avatar: "RP",
    avatarBg: COLORS.indigo100,
  },
];

const STOCK_ALERTS: StockAlertItem[] = [
  {
    id: ID_OUTLET_MENTENG + "-kpt",
    product: "Keripik Tempe",
    outlet: "Outlet Pusat - Menteng",
    currentStock: 0,
    minStock: 10,
    unit: "bungkus",
    level: "critical",
  },
  {
    id: ID_OUTLET_MENTENG + "-eth",
    product: "Es Teh Manis",
    outlet: "Outlet Pusat - Menteng",
    currentStock: 4,
    minStock: 20,
    unit: "gelas",
    level: "low",
  },
  {
    id: ID_OUTLET_TEBET + "-ksu",
    product: "Kopi Susu Gula Aren",
    outlet: "Outlet Cabang - Tebet",
    currentStock: 6,
    minStock: 10,
    unit: "gelas",
    level: "low",
  },
];

const OUTLETS: OutletStatusItem[] = [
  {
    id: ID_OUTLET_MENTENG,
    name: "Outlet Pusat - Menteng",
    status: "open",
    activeKasirs: 2,
    todayTxn: 32,
    todayOmzet: 2_780_000,
    address: "Jl. Menteng Raya No. 12, Menteng, Jakarta Pusat 10310",
  },
  {
    id: ID_OUTLET_TEBET,
    name: "Outlet Cabang - Tebet",
    status: "open",
    activeKasirs: 1,
    todayTxn: 19,
    todayOmzet: 1_620_000,
    address: "Jl. Dr. Saharjo No. 45, Tebet, Jakarta Selatan 12850",
  },
];

const OMZET_HOURLY: DailyOmzetPoint[] = [
  { hour: "08:00", omzet: 120_000 },
  { hour: "09:00", omzet: 285_000 },
  { hour: "10:00", omzet: 410_000 },
  { hour: "11:00", omzet: 540_000 },
  { hour: "12:00", omzet: 890_000 },
  { hour: "13:00", omzet: 760_000 },
  { hour: "14:00", omzet: 620_000 },
  { hour: "15:00", omzet: 480_000 },
  { hour: "16:00", omzet: 370_000 },
  { hour: "17:00", omzet: 445_000 },
  { hour: "18:00", omzet: 280_000 },
];

// ---- Main exports ----

export const DASHBOARD_SUMMARY: OwnerDashboardSummary = {
  omzetToday: 4_400_000,
  omzetYesterday: 3_850_000,
  txnToday: 51,
  txnYesterday: 46,
  activeKasirCount: 3,
  totalKasirCount: 5,
  stockAlertCount: 3,
  topProducts: TOP_PRODUCTS,
  activeKasirs: ACTIVE_KASIRS,
  stockAlerts: STOCK_ALERTS,
  outlets: OUTLETS,
  omzetHourly: OMZET_HOURLY,
};

const WEEKLY_DATA: WeeklyOmzetPoint[] = [
  { day: "Sen", omzet: 3_200_000, txn: 38 },
  { day: "Sel", omzet: 2_950_000, txn: 34 },
  { day: "Rab", omzet: 4_100_000, txn: 52 },
  { day: "Kam", omzet: 3_750_000, txn: 45 },
  { day: "Jum", omzet: 5_200_000, txn: 64 },
  { day: "Sab", omzet: 6_800_000, txn: 82 },
  { day: "Min", omzet: 4_400_000, txn: 51 },
];

export const SALES_TREND: OwnerSalesTrend = {
  daily: WEEKLY_DATA,
  topProducts: TOP_PRODUCTS,
};

const LIVE_TRANSACTIONS: LiveTransaction[] = [
  {
    id: "txn-001",
    outlet: "Menteng",
    kasir: "Rina W.",
    itemCount: 3,
    total: 52_000,
    method: "qris",
    time: "14:32",
  },
  {
    id: "txn-002",
    outlet: "Tebet",
    kasir: "Siti R.",
    itemCount: 1,
    total: 25_000,
    method: "tunai",
    time: "14:28",
  },
  {
    id: "txn-003",
    outlet: "Menteng",
    kasir: "Dedi K.",
    itemCount: 2,
    total: 38_000,
    method: "transfer",
    time: "14:25",
  },
  {
    id: "txn-004",
    outlet: "Menteng",
    kasir: "Rina W.",
    itemCount: 4,
    total: 74_000,
    method: "qris",
    time: "14:19",
  },
  {
    id: "txn-005",
    outlet: "Tebet",
    kasir: "Siti R.",
    itemCount: 2,
    total: 47_000,
    method: "tunai",
    time: "14:14",
  },
  {
    id: "txn-006",
    outlet: "Menteng",
    kasir: "Dedi K.",
    itemCount: 1,
    total: 15_000,
    method: "tunai",
    time: "14:08",
  },
  {
    id: "txn-007",
    outlet: "Menteng",
    kasir: "Rina W.",
    itemCount: 3,
    total: 61_000,
    method: "qris",
    time: "14:01",
  },
  {
    id: "txn-008",
    outlet: "Tebet",
    kasir: "Siti R.",
    itemCount: 5,
    total: 93_000,
    method: "transfer",
    time: "13:55",
  },
];

export const LIVE_ACTIVITY: OwnerLiveActivity = {
  recentTransactions: LIVE_TRANSACTIONS,
  activeKasirs: ACTIVE_KASIRS,
};
