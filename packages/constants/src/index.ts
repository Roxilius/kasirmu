import type {
  BusinessType,
  ExpenseCategory,
  FailureReason,
  OutletStatus,
  OwnerStatus,
  PaketName,
  PaketStatus,
  PaketTier,
  PaymentMethodKey,
  PendingActionType,
  ProductStatus,
  Role,
  StockOutReason,
  SyncStatus,
  TransactionStatus,
  ShiftStatus,
} from "@kasirmu/types";

export * from "./permissions";

/** Role platform/tenant. */
export const ROLES: readonly Role[] = ["SUPER_ADMIN", "OWNER", "KASIR"] as const;

/**
 * Himpunan TIPE metode pembayaran (enum domain, mirror CHECK constraint DB).
 * Tuple literal agar bisa dipakai z.enum() di @kasirmu/contracts.
 * Catatan: metode yang AKTIF per-tenant datang dari BE (PaymentMethodConfig), bukan dari sini.
 */
export const PAYMENT_METHODS = [
  "tunai",
  "qris",
  "kartu",
  "transfer",
] as const satisfies readonly PaymentMethodKey[];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodKey, string> = {
  tunai: "Tunai",
  qris: "QRIS",
  kartu: "Kartu",
  transfer: "Transfer",
};

// Tuple literal (as const satisfies) agar bisa langsung dipakai z.enum() di @kasirmu/contracts.
export const OUTLET_STATUSES = [
  "open",
  "closed",
  "maintenance",
  "locked",
] as const satisfies readonly OutletStatus[];

export const PRODUCT_STATUSES = [
  "active",
  "inactive",
] as const satisfies readonly ProductStatus[];

export const OWNER_STATUSES = [
  "active",
  "trial",
  "suspended",
  "past_due",
] as const satisfies readonly OwnerStatus[];

/** Jenis usaha owner (mirror CHECK owners.biz_type). Nilai = kode; label di bawah. */
export const BUSINESS_TYPES = [
  "fnb",
  "retail",
  "minimarket",
  "warung",
  "kafe",
  "restoran",
  "laundry",
  "jasa",
  "toko",
  "lainnya",
] as const satisfies readonly BusinessType[];

/** Label tampilan jenis usaha (presentasi FE; DB simpan kode). */
export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  fnb: "F&B",
  retail: "Retail",
  minimarket: "Minimarket",
  warung: "Warung",
  kafe: "Kafe",
  restoran: "Restoran",
  laundry: "Laundry",
  jasa: "Jasa",
  toko: "Toko",
  lainnya: "Lainnya",
};

export const SHIFT_STATUSES = ["active", "closed"] as const satisfies readonly ShiftStatus[];

export const TRANSACTION_STATUSES = [
  "completed",
  "cancel_requested",
  "cancelled",
] as const satisfies readonly TransactionStatus[];

export const SYNC_STATUSES = [
  "pending",
  "sending",
  "synced",
  "needs_review",
] as const satisfies readonly SyncStatus[];

/** Kategori pengeluaran (mirror CHECK expenses.category). */
export const EXPENSE_CATEGORIES = [
  "sewa",
  "listrik_air",
  "gaji",
  "bahan_baku",
  "marketing",
  "peralatan",
  "lainnya",
] as const satisfies readonly ExpenseCategory[];

/** Label tampilan kategori pengeluaran (presentasi FE; tak ada kolom label di DB). */
export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  sewa: "Sewa Tempat",
  listrik_air: "Listrik & Air",
  gaji: "Gaji Karyawan",
  bahan_baku: "Bahan Baku",
  marketing: "Marketing & Promosi",
  peralatan: "Peralatan & Inventaris",
  lainnya: "Lainnya",
};

/** Alasan stok keluar (mirror CHECK stock_movements.out_reason). */
export const STOCK_OUT_REASONS = [
  "rusak",
  "kadaluarsa",
  "hilang",
  "sample",
  "lainnya",
] as const satisfies readonly StockOutReason[];

/** Label tampilan alasan stok keluar (presentasi FE; tak ada kolom label di DB). */
export const STOCK_OUT_REASON_LABELS: Record<StockOutReason, string> = {
  rusak: "Rusak",
  kadaluarsa: "Kadaluarsa",
  hilang: "Hilang",
  sample: "Sample / Tester",
  lainnya: "Lainnya",
};

// ── Paket / langganan (DB master) ───────────────────────────────────
/** Tier paket (mirror CHECK pakets.tier). */
export const PAKET_TIERS = ["starter", "pro", "enterprise"] as const satisfies readonly PaketTier[];

/** Status paket (mirror CHECK pakets.status). */
export const PAKET_STATUSES = ["active", "draft", "archived"] as const satisfies readonly PaketStatus[];

/** Nama paket yang bisa di-assign owner (billing-plan; bukan tier). */
export const PAKET_NAMES = ["Starter", "Pro", "Pro Yearly"] as const satisfies readonly PaketName[];

/** Alasan gagal pembayaran langganan (mirror payment_transactions.failure_reason). */
export const PAYMENT_FAILURE_REASONS = [
  "insufficient_funds",
  "card_declined",
  "card_expired",
  "bank_error",
  "fraud_suspected",
  "user_cancelled",
] as const satisfies readonly FailureReason[];

/** Tipe pending action platform (mirror CHECK pending_actions.type). */
export const PENDING_ACTION_TYPES = [
  "failed_payment",
  "manual_upgrade",
  "refund_request",
  "downgrade_request",
  "dispute",
] as const satisfies readonly PendingActionType[];

// ── Midtrans (UI pembayaran custom) ─────────────────────────────────
// CATATAN: `packages/constants` = konstanta murni FE (web/mobile), tanpa data BE. Pengetahuan
// PROTOKOL Midtrans (katalog channel, pemetaan method→payment_type, base URL, arti status mentah)
// ADA DI BE — diwakili `@kasirmu/mock` + gateway server saat mock. FE menerima status SUDAH
// ternormalisasi (pending|paid|failed) & merender berdasarkan bentuk hasil charge.

/** Interval polling status pembayaran (ms) — murni UX FE. */
export const MIDTRANS_POLL_INTERVAL_MS = 4000;

/** Nama header HTTP standar. */
export const HEADERS = {
  idempotencyKey: "Idempotency-Key",
  apiVersion: "X-API-Version",
} as const;

/** Default ukuran halaman listing. */
export const DEFAULT_PAGE_SIZE = 20;

/** Zona waktu tampilan aplikasi. */
export const APP_TIMEZONE = "Asia/Jakarta";
