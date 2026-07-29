import { describe, expect, it } from "vitest";
import type { PosTransaction } from "@/src/shared/types/transaction";
import { computeShiftReport, selisihKas } from "./compute-shift-report";

function txn(over: Partial<PosTransaction> = {}): PosTransaction {
  return {
    id: "T1",
    code: "TRX-01-20260728-001",
    createdAt: "2026-07-28T10:00:00.000Z",
    items: [],
    subtotal: 100_000,
    discount: 0,
    tax: 0,
    total: 100_000,
    method: "tunai",
    change: 0,
    cashier: "Rina",
    kasirId: "K1",
    kasirName: "Rina",
    memberName: "Umum",
    status: "completed",
    outletId: "O1",
    outletName: "Toko Pusat",
    shiftId: "S1",
    ...over,
  };
}

const SHIFT = { id: "S1", kasAwal: 200_000 };

describe("computeShiftReport — cakupan transaksi", () => {
  it("hanya menghitung transaksi milik shift ini", () => {
    const report = computeShiftReport([txn(), txn({ id: "T2", shiftId: "S2" })], SHIFT);
    expect(report.count).toBe(1);
    expect(report.sales).toBe(100_000);
  });

  // Penanda device untuk transaksi yang dibuat sebelum shift punya id server.
  it("ikut menghitung shiftId 'active'", () => {
    const report = computeShiftReport([txn({ shiftId: "active" })], SHIFT);
    expect(report.count).toBe(1);
  });

  it("mengecualikan transaksi yang sudah dibatalkan", () => {
    const report = computeShiftReport([txn(), txn({ id: "T2", status: "cancelled" })], SHIFT);
    expect(report.count).toBe(1);
    expect(report.sales).toBe(100_000);
  });

  it("pengajuan batal dihitung sebagai void tapi masih menambah penjualan", () => {
    const report = computeShiftReport([txn({ status: "cancel_requested" })], SHIFT);
    expect(report.voids).toBe(1);
    expect(report.sales).toBe(100_000);
  });

  it("tanpa shift aktif → laporan kosong, expected = 0", () => {
    const report = computeShiftReport([txn()], null);
    expect(report.count).toBe(0);
    expect(report.expected).toBe(0);
  });
});

describe("computeShiftReport — rekap uang", () => {
  it("memecah penjualan per metode bayar", () => {
    const report = computeShiftReport(
      [
        txn({ method: "tunai", total: 100_000 }),
        txn({ id: "T2", method: "qris", total: 50_000 }),
        txn({ id: "T3", method: "transfer", total: 25_000 }),
      ],
      SHIFT,
    );
    expect(report.byMethod).toEqual({ tunai: 100_000, qris: 50_000, transfer: 25_000 });
    expect(report.sales).toBe(175_000);
  });

  it("menjumlahkan diskon & pajak", () => {
    const report = computeShiftReport(
      [txn({ discount: 5_000, tax: 1_000 }), txn({ id: "T2", discount: 2_000, tax: 500 })],
      SHIFT,
    );
    expect(report.discount).toBe(7_000);
    expect(report.tax).toBe(1_500);
  });

  // Inti rekonsiliasi laci: hanya penjualan TUNAI yang menambah kas fisik.
  it("expected = kas awal + penjualan tunai saja", () => {
    const report = computeShiftReport(
      [txn({ method: "tunai", total: 100_000 }), txn({ id: "T2", method: "qris", total: 900_000 })],
      SHIFT,
    );
    expect(report.expected).toBe(300_000); // 200.000 + 100.000
  });
});

describe("selisihKas — bertanda", () => {
  it("kas fisik lebih banyak → positif", () => {
    expect(selisihKas(320_000, 300_000)).toBe(20_000);
  });
  it("kas fisik kurang → negatif (bukan di-clamp)", () => {
    expect(selisihKas(280_000, 300_000)).toBe(-20_000);
  });
  it("cocok → nol", () => {
    expect(selisihKas(300_000, 300_000)).toBe(0);
  });
});
