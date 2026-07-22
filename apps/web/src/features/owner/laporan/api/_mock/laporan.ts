// Mock data for Laporan & Analitik
// Reference date: 2026-05-24
import { COLORS } from "@/shared/lib/theme";
import {
  ID_KASIR_AHMAD,
  ID_KASIR_RIZKY,
  ID_KASIR_SITI,
  ID_OUTLET_MENTENG,
  ID_OUTLET_TEBET,
} from "@/features/owner/shared/_ids";

export const OMZET_HARIAN = Array.from({ length: 30 }, (_, i) => {
  const d = new Date("2026-05-24");
  d.setDate(d.getDate() - (29 - i));
  const day = d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
  // Deterministik (tanpa Math.random) — reload menghasilkan seri yang sama,
  // selaras filosofi mock derive lain (server/_mock/derive.ts). Rentang dijaga.
  const base = 2_500_000 + Math.sin(i * 0.7) * 800_000 + (Math.sin(i * 2.3 + 1) + 1) * 300_000;
  return {
    day,
    date: d.toISOString().slice(0, 10),
    omzet: Math.round(base / 1000) * 1000,
    txn: Math.round(base / 95_000),
  };
});

export const OMZET_MINGGUAN = [
  { week: "W1 Apr", omzet: 14_200_000, txn: 148 },
  { week: "W2 Apr", omzet: 16_800_000, txn: 172 },
  { week: "W3 Apr", omzet: 15_500_000, txn: 162 },
  { week: "W4 Apr", omzet: 17_900_000, txn: 185 },
  { week: "W1 Mei", omzet: 18_300_000, txn: 194 },
  { week: "W2 Mei", omzet: 16_700_000, txn: 175 },
  { week: "W3 Mei", omzet: 19_100_000, txn: 201 },
  { week: "W4 Mei", omzet: 9_800_000, txn: 104 },
];

export const OMZET_BULANAN = [
  { month: "Okt 25", omzet: 48_200_000, txn: 512 },
  { month: "Nov 25", omzet: 52_700_000, txn: 558 },
  { month: "Des 25", omzet: 61_400_000, txn: 647 },
  { month: "Jan 26", omzet: 54_100_000, txn: 573 },
  { month: "Feb 26", omzet: 49_800_000, txn: 527 },
  { month: "Mar 26", omzet: 57_300_000, txn: 608 },
  { month: "Apr 26", omzet: 64_400_000, txn: 667 },
  { month: "Mei 26", omzet: 49_600_000, txn: 518 },
];

export const TOP_PRODUCTS = [
  {
    rank: 1,
    name: "Kopi Susu Gula Aren",
    sku: "KSU-001",
    category: "Minuman",
    qtySold: 842,
    revenue: 15_156_000,
    avgPrice: 18_000,
  },
  {
    rank: 2,
    name: "Nasi Goreng Spesial",
    sku: "NGS-003",
    category: "Makanan",
    qtySold: 615,
    revenue: 15_375_000,
    avgPrice: 25_000,
  },
  {
    rank: 3,
    name: "Es Teh Manis",
    sku: "ETM-002",
    category: "Minuman",
    qtySold: 934,
    revenue: 7_472_000,
    avgPrice: 8_000,
  },
  {
    rank: 4,
    name: "Keripik Tempe",
    sku: "KPT-006",
    category: "Snack",
    qtySold: 523,
    revenue: 2_615_000,
    avgPrice: 5_000,
  },
];

export const STOCK_REPORT = [
  {
    outletId: ID_OUTLET_MENTENG,
    outletName: "Outlet Pusat - Menteng",
    product: "Kopi Susu Gula Aren",
    sku: "KSU-001",
    unit: "gelas",
    stokSaat: 48,
    stokMinimum: 10,
    status: "ok",
  },
  {
    outletId: ID_OUTLET_MENTENG,
    outletName: "Outlet Pusat - Menteng",
    product: "Nasi Goreng Spesial",
    sku: "NGS-003",
    unit: "porsi",
    stokSaat: 12,
    stokMinimum: 15,
    status: "low",
  },
  {
    outletId: ID_OUTLET_MENTENG,
    outletName: "Outlet Pusat - Menteng",
    product: "Es Teh Manis",
    sku: "ETM-002",
    unit: "gelas",
    stokSaat: 85,
    stokMinimum: 20,
    status: "ok",
  },
  {
    outletId: ID_OUTLET_MENTENG,
    outletName: "Outlet Pusat - Menteng",
    product: "Keripik Tempe",
    sku: "KPT-006",
    unit: "bungkus",
    stokSaat: 0,
    stokMinimum: 10,
    status: "empty",
  },
  {
    outletId: ID_OUTLET_TEBET,
    outletName: "Outlet Cabang - Tebet",
    product: "Kopi Susu Gula Aren",
    sku: "KSU-001",
    unit: "gelas",
    stokSaat: 31,
    stokMinimum: 10,
    status: "ok",
  },
  {
    outletId: ID_OUTLET_TEBET,
    outletName: "Outlet Cabang - Tebet",
    product: "Nasi Goreng Spesial",
    sku: "NGS-003",
    unit: "porsi",
    stokSaat: 8,
    stokMinimum: 15,
    status: "low",
  },
  {
    outletId: ID_OUTLET_TEBET,
    outletName: "Outlet Cabang - Tebet",
    product: "Es Teh Manis",
    sku: "ETM-002",
    unit: "gelas",
    stokSaat: 62,
    stokMinimum: 20,
    status: "ok",
  },
  {
    outletId: ID_OUTLET_TEBET,
    outletName: "Outlet Cabang - Tebet",
    product: "Keripik Tempe",
    sku: "KPT-006",
    unit: "bungkus",
    stokSaat: 5,
    stokMinimum: 10,
    status: "low",
  },
];

export const KASIR_PERFORMANCE = [
  {
    kasirId: ID_KASIR_AHMAD,
    name: "Ahmad Fauzi",
    avatar: "AF",
    avatarBg: COLORS.green100,
    outlet: "Pusat & Tebet",
    txnCount: 312,
    omzet: 28_450_000,
    avgPerTxn: 91_186,
    shiftCount: 18,
    cancelCount: 2,
  },
  {
    kasirId: ID_KASIR_SITI,
    name: "Siti Rahayu",
    avatar: "SR",
    avatarBg: COLORS.amber100,
    outlet: "Outlet Pusat",
    txnCount: 247,
    omzet: 19_830_000,
    avgPerTxn: 80_283,
    shiftCount: 16,
    cancelCount: 1,
  },
  {
    kasirId: ID_KASIR_RIZKY,
    name: "Rizky Pratama",
    avatar: "RP",
    avatarBg: COLORS.indigo100,
    outlet: "Outlet Tebet",
    txnCount: 185,
    omzet: 14_210_000,
    avgPerTxn: 76_811,
    shiftCount: 14,
    cancelCount: 3,
  },
];
