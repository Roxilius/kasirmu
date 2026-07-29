import type { Rupiah } from "@kasirmu/types";

/**
 * Tipe input lapisan usecase. Tinggal di `core/` (bukan `stores/`) supaya usecase
 * tak bergantung pada lapisan di atasnya — store & UI yang menyesuaikan.
 */

export interface CartLine {
  lineId: string;
  productId: string;
  name: string;
  /** URI gambar produk; null → UI render ikon fallback. */
  image: string | null;
  variantId: string | null;
  uomConversionId: string | null;
  note: string;
  qty: number;
  unitPrice: Rupiah;
  hargaBeli: Rupiah;
  subtotal: Rupiah;
}

export interface ManualDiscount {
  type: "percentage" | "fixed";
  value: number;
}

/**
 * Member secukupnya untuk transaksi — sengaja BUKAN `MemberRow` agar `core/`
 * tak mengenal skema DB. Baris DB memenuhi bentuk ini secara struktural.
 */
export interface MemberSnapshot {
  id: string;
  name: string;
  canCredit: boolean;
  memberTypeId: string;
}

/** Siapa & di mana transaksi terjadi — dibaca store dari sesi, lalu disuntikkan. */
export interface PosActor {
  userId: string;
  userName: string;
  outletId: string;
  outletName: string;
  shiftId: string;
}
