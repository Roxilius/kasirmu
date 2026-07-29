import { PAYMENT_METHODS } from "@kasirmu/constants";
import type { PaymentMethodKey, Rupiah } from "@kasirmu/types";
import type { PosTransaction } from "@/src/shared/types/transaction";

/** Laporan Z: rekap transaksi satu shift + rekonsiliasi kas laci. */
export interface ShiftReport {
  /** Jumlah transaksi yang dihitung (batal tidak termasuk). */
  count: number;
  sales: Rupiah;
  discount: Rupiah;
  tax: Rupiah;
  /** Transaksi yang menunggu persetujuan batal (belum mengurangi penjualan). */
  voids: number;
  byMethod: Record<PaymentMethodKey, Rupiah>;
  /** Kas tunai yang seharusnya ada di laci = kas awal + penjualan tunai. */
  expected: Rupiah;
}

/** Shift aktif — hanya field yang dibutuhkan laporan (bukan seluruh ActiveShift). */
interface ShiftScope {
  id: string;
  kasAwal: Rupiah;
}

const emptyByMethod = (): Record<PaymentMethodKey, Rupiah> =>
  Object.fromEntries(PAYMENT_METHODS.map((m) => [m, 0])) as Record<PaymentMethodKey, Rupiah>;

/**
 * Rekap transaksi milik satu shift. Fungsi murni (tanpa React/DB) supaya bisa
 * diuji tanpa emulator — dipanggil dari layar tutup shift.
 *
 * Catatan: `shiftId === "active"` adalah penanda device untuk transaksi yang
 * dibuat sebelum shift punya id server; ikut dihitung ke shift berjalan.
 */
export function computeShiftReport(
  transactions: PosTransaction[],
  shift: ShiftScope | null,
): ShiftReport {
  const list = transactions.filter(
    (t) => (t.shiftId === shift?.id || t.shiftId === "active") && t.status !== "cancelled",
  );

  const byMethod = emptyByMethod();
  let sales = 0;
  let discount = 0;
  let tax = 0;
  let voids = 0;

  for (const t of list) {
    if (t.status === "cancel_requested") voids++;
    byMethod[t.method] += t.total;
    sales += t.total;
    discount += t.discount;
    tax += t.tax;
  }

  return {
    count: list.length,
    sales,
    discount,
    tax,
    voids,
    byMethod,
    expected: (shift?.kasAwal ?? 0) + byMethod.tunai,
  };
}

/**
 * Selisih kas = hitungan fisik − yang seharusnya. **Bertanda**: negatif berarti
 * kas kurang, positif berarti lebih — keduanya perlu ditampilkan apa adanya.
 */
export function selisihKas(kasAkhir: Rupiah, expected: Rupiah): Rupiah {
  return kasAkhir - expected;
}
