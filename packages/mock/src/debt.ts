import type { DebtRecord } from "@kasirmu/types";
import {
  ID_DEBT_001,
  ID_DEBT_002,
  ID_DEBT_003,
  ID_DEBT_004,
  ID_DEBT_005,
  ID_DEBT_006,
  ID_DEBT_007,
  ID_DEBT_008,
  ID_DEBT_009,
  ID_DEBT_010,
  ID_MEMBER_001,
  ID_MEMBER_002,
  ID_MEMBER_003,
  ID_MEMBER_005,
  ID_KASIR_AHMAD,
  ID_KASIR_SITI,
} from "./ids";

export const MOCK_DEBT_RECORDS: DebtRecord[] = [
  // Toko Barokah (ID_MEMBER_001) — net debt: 2.500.000
  { id: ID_DEBT_001, memberId: ID_MEMBER_001, memberName: "Toko Barokah", type: "debt", amount: 3000000, note: "Pembelian grosir kopi & teh Mei 2026", kasirId: ID_KASIR_AHMAD, kasirName: "Ahmad Fauzi", createdAt: "2026-05-10T09:30:00.000Z" },
  { id: ID_DEBT_002, memberId: ID_MEMBER_001, memberName: "Toko Barokah", type: "payment", amount: 500000, note: "Bayar sebagian — transfer BCA", createdAt: "2026-05-18T14:00:00.000Z" },
  { id: ID_DEBT_003, memberId: ID_MEMBER_001, memberName: "Toko Barokah", type: "debt", amount: 750000, note: "Tambahan order snack", kasirId: ID_KASIR_SITI, kasirName: "Siti Rahayu", createdAt: "2026-05-20T10:00:00.000Z" },
  { id: ID_DEBT_004, memberId: ID_MEMBER_001, memberName: "Toko Barokah", type: "payment", amount: 750000, note: "Bayar lunas order snack", createdAt: "2026-05-22T11:00:00.000Z" },
  // UD Maju Jaya (ID_MEMBER_002) — net debt: 1.200.000
  { id: ID_DEBT_005, memberId: ID_MEMBER_002, memberName: "UD Maju Jaya", type: "debt", amount: 2000000, note: "Order grosir mingguan", kasirId: ID_KASIR_AHMAD, kasirName: "Ahmad Fauzi", createdAt: "2026-05-12T08:00:00.000Z" },
  { id: ID_DEBT_006, memberId: ID_MEMBER_002, memberName: "UD Maju Jaya", type: "payment", amount: 800000, note: "Pembayaran parsial", createdAt: "2026-05-18T16:00:00.000Z" },
  // Warung Bu Sari (ID_MEMBER_003) — net debt: 450.000
  { id: ID_DEBT_007, memberId: ID_MEMBER_003, memberName: "Warung Bu Sari", type: "debt", amount: 700000, note: "Ambil makanan & minuman", kasirId: ID_KASIR_SITI, kasirName: "Siti Rahayu", createdAt: "2026-05-08T10:00:00.000Z" },
  { id: ID_DEBT_008, memberId: ID_MEMBER_003, memberName: "Warung Bu Sari", type: "payment", amount: 250000, note: "Bayar cash", createdAt: "2026-05-15T09:00:00.000Z" },
  // CV Sejahtera — riwayat lunas
  { id: ID_DEBT_009, memberId: ID_MEMBER_005, memberName: "CV Sejahtera", type: "debt", amount: 1500000, note: "Order lama April 2026", kasirId: ID_KASIR_AHMAD, kasirName: "Ahmad Fauzi", createdAt: "2026-04-05T09:00:00.000Z" },
  { id: ID_DEBT_010, memberId: ID_MEMBER_005, memberName: "CV Sejahtera", type: "payment", amount: 1500000, note: "Lunas — transfer BNI", createdAt: "2026-04-20T10:00:00.000Z" },
];
