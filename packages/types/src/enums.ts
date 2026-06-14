/**
 * Union tipe status/enums domain (type-level).
 * Nilai runtime-nya (array/const) ada di @kasirmu/constants.
 */

export type Role = "SUPER_ADMIN" | "OWNER" | "KASIR";

export type OutletStatus = "open" | "closed" | "maintenance" | "locked";
export type ProductStatus = "active" | "inactive";
export type AccountStatus = "active" | "inactive";
export type MemberStatus = "active" | "inactive";

export type PaymentMethodKey = "tunai" | "qris" | "kartu" | "transfer";

/** Status tenant/owner di DB master (mirror CHECK owners.status). */
export type OwnerStatus = "active" | "trial" | "suspended" | "past_due";

/** Jenis usaha owner (closed enum, mirror CHECK owners.biz_type). Label di @kasirmu/constants. */
export type BusinessType =
  | "fnb"
  | "retail"
  | "minimarket"
  | "warung"
  | "kafe"
  | "restoran"
  | "laundry"
  | "jasa"
  | "toko"
  | "lainnya";

export type ShiftStatus = "active" | "closed";
export type TransactionStatus = "completed" | "cancel_requested" | "cancelled";

export type StockMovementType = "in" | "out" | "adjustment" | "transfer" | "sale";
export type StockOutReason = "rusak" | "kadaluarsa" | "hilang" | "sample" | "lainnya";

export type DebtEntryType = "debt" | "payment";
export type DebtStatus = "open" | "partial" | "paid";

/** Status item outbox sinkronisasi offline (mobile). */
export type SyncStatus = "pending" | "sending" | "synced" | "needs_review";

export type ExpenseCategory =
  | "sewa"
  | "listrik_air"
  | "gaji"
  | "bahan_baku"
  | "marketing"
  | "peralatan"
  | "lainnya";
