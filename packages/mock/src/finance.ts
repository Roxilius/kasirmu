import type { Expense, OtherIncome } from "@kasirmu/types";
import {
  ID_EXP_001, ID_EXP_002, ID_EXP_003, ID_EXP_004,
  ID_EXP_005, ID_EXP_006, ID_EXP_007, ID_EXP_008,
  ID_EXP_009, ID_EXP_010, ID_EXP_011, ID_EXP_012,
  ID_EXP_013, ID_EXP_014, ID_EXP_015,
  ID_INC_001, ID_INC_002, ID_INC_003, ID_INC_004, ID_INC_005,
  ID_OUTLET_MENTENG, ID_OUTLET_SUDIRMAN,
} from "./ids/owner";

// ── Expenses ────────────────────────────────────────────────────
// Outlet names and IDs are consistent with MOCK_OUTLETS.
// Expenses without outletId are business-wide (e.g. gaji, marketing global).
export const MOCK_EXPENSES: Expense[] = [
  // ── Mei 2026 ──────────────────────────────────────────────────
  { id: ID_EXP_001, category: "sewa",        description: "Sewa Outlet Pusat - Menteng bulan Mei",      amount:  8_000_000, date: "2026-05-01", outletId: ID_OUTLET_MENTENG,  outletName: "Outlet Pusat - Menteng",    createdAt: "2026-05-01T08:00:00Z" },
  { id: ID_EXP_002, category: "sewa",        description: "Sewa Outlet Cabang - Sudirman bulan Mei",    amount: 12_000_000, date: "2026-05-01", outletId: ID_OUTLET_SUDIRMAN, outletName: "Outlet Cabang - Sudirman",  createdAt: "2026-05-01T08:05:00Z" },
  { id: ID_EXP_003, category: "listrik_air", description: "Tagihan listrik & air Mei — Menteng",        amount:  1_250_000, date: "2026-05-05", outletId: ID_OUTLET_MENTENG,  outletName: "Outlet Pusat - Menteng",    createdAt: "2026-05-05T09:00:00Z" },
  { id: ID_EXP_004, category: "listrik_air", description: "Tagihan listrik & air Mei — Sudirman",       amount:  1_800_000, date: "2026-05-05", outletId: ID_OUTLET_SUDIRMAN, outletName: "Outlet Cabang - Sudirman",  createdAt: "2026-05-05T09:10:00Z" },
  { id: ID_EXP_005, category: "gaji",        description: "Gaji seluruh kasir & karyawan Mei",          amount: 18_500_000, date: "2026-05-10", createdAt: "2026-05-10T10:00:00Z" },
  { id: ID_EXP_006, category: "marketing",   description: "Iklan Instagram & endorsement Mei",          amount:  2_000_000, date: "2026-05-12", createdAt: "2026-05-12T11:00:00Z" },
  { id: ID_EXP_007, category: "peralatan",   description: "Servis mesin kasir & printer struk",         amount:    750_000, date: "2026-05-14", createdAt: "2026-05-14T13:00:00Z" },
  { id: ID_EXP_008, category: "lainnya",     description: "Biaya administrasi & alat tulis kantor",     amount:    350_000, date: "2026-05-18", createdAt: "2026-05-18T14:00:00Z" },

  // ── April 2026 ────────────────────────────────────────────────
  { id: ID_EXP_009, category: "sewa",        description: "Sewa Outlet Pusat - Menteng bulan April",    amount:  8_000_000, date: "2026-04-01", outletId: ID_OUTLET_MENTENG,  outletName: "Outlet Pusat - Menteng",    createdAt: "2026-04-01T08:00:00Z" },
  { id: ID_EXP_010, category: "sewa",        description: "Sewa Outlet Cabang - Sudirman bulan April",  amount: 12_000_000, date: "2026-04-01", outletId: ID_OUTLET_SUDIRMAN, outletName: "Outlet Cabang - Sudirman",  createdAt: "2026-04-01T08:05:00Z" },
  { id: ID_EXP_011, category: "listrik_air", description: "Tagihan listrik & air April (semua outlet)", amount:  2_900_000, date: "2026-04-05", createdAt: "2026-04-05T09:00:00Z" },
  { id: ID_EXP_012, category: "gaji",        description: "Gaji seluruh kasir & karyawan April",        amount: 18_500_000, date: "2026-04-10", createdAt: "2026-04-10T10:00:00Z" },
  { id: ID_EXP_013, category: "bahan_baku",  description: "Restocking bahan baku non-transaksi April",  amount:  4_200_000, date: "2026-04-15", createdAt: "2026-04-15T11:00:00Z" },
  { id: ID_EXP_014, category: "marketing",   description: "Cetak banner & flyer promo April",           amount:  1_200_000, date: "2026-04-18", createdAt: "2026-04-18T12:00:00Z" },
  { id: ID_EXP_015, category: "lainnya",     description: "Biaya kebersihan & laundry April",           amount:    500_000, date: "2026-04-22", createdAt: "2026-04-22T13:00:00Z" },
];

// ── Other Income ─────────────────────────────────────────────────
export const MOCK_OTHER_INCOMES: OtherIncome[] = [
  { id: ID_INC_001, source: "Sewa Lahan Parkir",  description: "Pendapatan sewa lahan parkir ke pihak ketiga — Mei",       amount: 2_500_000, date: "2026-05-01", createdAt: "2026-05-01T10:00:00Z" },
  { id: ID_INC_002, source: "Catering & Event",    description: "Order catering acara perusahaan 15 Mei 2026",             amount: 4_800_000, date: "2026-05-15", createdAt: "2026-05-15T14:00:00Z" },
  { id: ID_INC_003, source: "Penjualan Aset Lama", description: "Jual printer lama — diganti printer baru",               amount:   500_000, date: "2026-05-20", createdAt: "2026-05-20T09:00:00Z" },
  { id: ID_INC_004, source: "Sewa Lahan Parkir",   description: "Pendapatan sewa lahan parkir ke pihak ketiga — April",   amount: 2_500_000, date: "2026-04-01", createdAt: "2026-04-01T10:00:00Z" },
  { id: ID_INC_005, source: "Catering & Event",    description: "Order catering seminar 10 April 2026",                   amount: 3_200_000, date: "2026-04-10", createdAt: "2026-04-10T15:00:00Z" },
];
