import type { DiscountType, Rupiah } from "@kasirmu/types";
import { roundRp } from "./money";

export interface TotalsLine {
  subtotal: Rupiah;
}

export interface DiscountConfigLike {
  type: DiscountType;
  value: number;
  minPurchase?: number;
}

export interface TaxConfigLike {
  ppnEnabled: boolean;
  /** `percentage` (default) pakai `ppnRate`; `fixed` pakai `ppnAmount`. */
  ppnMode?: "percentage" | "fixed";
  ppnRate: number;
  ppnAmount?: number;
  ppnIncluded: boolean;
}

export interface ComputeTotalsOptions {
  discountConfig?: DiscountConfigLike | null;
  manualDiscount?: { type: DiscountType; value: number } | null;
  tax?: TaxConfigLike | null;
}

export interface CartTotals {
  subtotal: Rupiah;
  discount: Rupiah;
  tax: Rupiah;
  total: Rupiah;
}

/**
 * Hitung total keranjang (00-foundation §6). Urutan: subtotal → −diskon → +pajak.
 * Server authoritative; hasil ini WAJIB cocok dengan server ±Rp0.
 */
export function computeTotals(
  cart: TotalsLine[],
  { discountConfig, manualDiscount, tax }: ComputeTotalsOptions = {},
): CartTotals {
  const subtotal = cart.reduce((s, i) => s + i.subtotal, 0);

  let discount = 0;
  if (discountConfig && subtotal >= (discountConfig.minPurchase || 0)) {
    discount =
      discountConfig.type === "percentage"
        ? roundRp((subtotal * discountConfig.value) / 100)
        : discountConfig.value;
  }
  if (manualDiscount && manualDiscount.value > 0) {
    discount +=
      manualDiscount.type === "percentage"
        ? roundRp((subtotal * manualDiscount.value) / 100)
        : manualDiscount.value;
  }
  discount = Math.min(discount, subtotal);

  const taxBase = subtotal - discount;
  let taxAmt = 0;
  if (tax?.ppnEnabled && !tax.ppnIncluded) {
    taxAmt =
      tax.ppnMode === "fixed" ? roundRp(tax.ppnAmount ?? 0) : ppnDari(taxBase, tax.ppnRate, false);
  }

  const total = taxBase + taxAmt;
  return { subtotal, discount, tax: taxAmt, total };
}

/** Kembalian tunai = maks(0, dibayar − total). Money integer rupiah (lihat conventions §3). */
export function kembalian(cashReceived: Rupiah, total: Rupiah): Rupiah {
  return Math.max(0, cashReceived - total);
}

/**
 * Kekurangan bayar tunai = maks(0, total − dibayar). Pasangan {@link kembalian}:
 * untuk satu pasang (dibayar, total) selalu ada tepat satu yang bernilai > 0.
 * Dipisah agar UI tak menghitung selisih bertanda sendiri (conventions §3).
 */
export function kurangBayar(cashReceived: Rupiah, total: Rupiah): Rupiah {
  return Math.max(0, total - cashReceived);
}

/**
 * Nominal PPN dari sebuah basis harga (HALF_UP via {@link roundRp}).
 * - `included=false` (eksklusif): PPN = base × rate% (ditambahkan ke base).
 * - `included=true` (inklusif): PPN sudah di dalam base → diekstraksi = base × rate/(100+rate).
 */
export function ppnDari(base: Rupiah, ratePct: number, included: boolean): Rupiah {
  return included ? roundRp((base * ratePct) / (100 + ratePct)) : roundRp((base * ratePct) / 100);
}
