/**
 * Entity domain operasional. Shape mengikuti kebutuhan klien POS (kaya/denormalized,
 * kompatibel dengan @kasirmu/calc). Field camelCase = sama dengan wire API (BE emit camelCase via
 * Jackson/OpenAPI; snake_case hanya di DB, dikonversi di sisi BE).
 * Status transaksi memakai terminologi DB: completed | cancel_requested | cancelled.
 */
import type { ISODate, ISODateString, Rupiah, UUID } from "./primitives";
import type {
  AccountStatus,
  DebtEntryType,
  DebtStatus,
  MemberStatus,
  OutletStatus,
  PaymentMethodKey,
  ProductStatus,
  ShiftStatus,
  TransactionStatus,
  StockMovementType,
  StockOutReason,
  ExpenseCategory,
} from "./enums";

export interface Outlet {
  id: UUID;
  name: string;
  address: string;
  phone: string;
  openTime: string;
  closeTime: string;
  imageUrl?: string;
  status: OutletStatus;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

/**
 * Flag permission per-kasir (override). Dikirim BE sebagai object (bukan flat array RBAC key);
 * key RBAC granular (mis. `transaction:cancel-request`) = detail internal BE, dipetakan ke flag ini.
 */
export interface KasirPermissions {
  canCancel: boolean;
  canDiscount: boolean;
  canViewShiftReport: boolean;
  canViewCostPrice: boolean;
  canManageMembers: boolean;
}

export interface Kasir {
  id: UUID;
  accountId: UUID;
  name: string;
  email: string;
  phone?: string;
  status: AccountStatus;
  permissions: KasirPermissions;
  avatar?: string;
  avatarBg?: string;
  outletIds: UUID[];
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

// ── Katalog ─────────────────────────────────────────────────────────
export interface Category {
  id: UUID;
  name: string;
  /** Jumlah produk aktif dalam kategori — dikomputasi BE (FE paginasi, tak hitung lokal). */
  productCount: number;
}

export interface Uom {
  id: UUID;
  name: string;
  productCount: number;
}

/**
 * Barcode eksternal (EAN/UPC/GTIN) per VARIAN — 0..N, tepat satu `isPrimary`.
 * Beda dari SKU: barcode dari pabrik (di-scan), SKU kode internal. (DB: product_barcodes)
 */
export interface Barcode {
  id: UUID;
  code: string;
  isPrimary: boolean;
}

/** Tier grosir per VARIAN — berlaku otomatis bila qty ≥ minQty (tier terbesar yang terpenuhi menang). */
export interface WholesaleTier {
  id: UUID;
  minQty: number;
  hargaJual: Rupiah;
}

/**
 * Varian = UNIT JUAL. Pemegang SKU (1:1), barcode (1:N), harga jual/beli, harga grosir,
 * dan template stok minimum. Stok BERJALAN tidak di sini — hidup di `StockEntry` per
 * `(variantId × outletId)`. Produk simpel = satu varian bernama "Default". (DB: product_variants)
 */
export interface ProductVariant {
  id: UUID;
  name: string;
  sku: string;
  barcodes: Barcode[];
  hargaJual: Rupiah;
  hargaBeli: Rupiah;
  wholesalePrices: WholesaleTier[];
  /** Template alert; stok aktual per-outlet di StockEntry. */
  stokMinimum: number;
}

/**
 * Konversi satuan — satu unit lebih besar dari satuan dasar produk (berlaku semua varian).
 * factor: 1 [name] = factor [unit dasar]. (DB: uom_conversions)
 */
export interface UomConversion {
  id: UUID;
  name: string;
  factor: number;
  hargaJual: Rupiah;
  hargaBeli: Rupiah;
}

/** Product = pengelompok (VARIANT-CENTRIC). Semua atribut jual ada di `variants[]` (selalu ≥ 1). */
export interface Product {
  id: UUID;
  name: string;
  /** URL gambar produk (opsional; BE bisa mengosongkan → FE fallback ikon kategori). */
  imageUrl?: string;
  categoryId: UUID;
  categoryName: string;
  /** Nama satuan dasar (tampilan), dari katalog uoms. */
  unit: string;
  /** FK → uoms.id (satuan dasar terkurasi katalog). */
  baseUomId: UUID;
  status: ProductStatus;
  variants: ProductVariant[];
  uomConversions: UomConversion[];
  deskripsi?: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type StockStatus = "ok" | "low" | "empty";

/** Stok berjalan per `(variantId × outletId)`. status (ok|low|empty) = derivasi stokSaat vs stokMinimum. (DB: product_stock) */
export interface StockEntry {
  variantId: UUID;
  outletId: UUID;
  stokSaat: number;
  stokMinimum: number;
  // Denormalisasi dari BE
  productId: UUID;
  productName: string;
  variantName: string;
  variantSku: string;
  categoryName?: string;
  outletName: string;
  unit: string;
  status: StockStatus;
}

export interface StockMovement {
  id: UUID;
  type: StockMovementType;
  outReason?: StockOutReason;
  productId: UUID;
  productName: string;
  variantId: UUID;
  variantName: string;
  variantSku: string;
  outletId: UUID;
  outletName: string;
  qty: number;
  qtyBefore: number;
  qtyAfter: number;
  note: string;
  actor: string;
  createdAt: ISODateString;
}

export interface StockOpnameItem {
  productId: UUID;
  productName: string;
  variantId: UUID;
  variantName: string;
  variantSku: string;
  unit: string;
  systemQty: number;
  physicalQty: number;
  diff: number;
}

export interface StockOpname {
  id: UUID;
  /** Nomor dokumen "OPN-YYYY-NNN" — di-generate server saat submit (doc_sequences); null/absen saat draft. */
  code?: string;
  outletId: UUID;
  outletName: string;
  date: ISODateString;
  status: "draft" | "submitted";
  items: StockOpnameItem[];
}

export interface TaxConfig {
  ppnEnabled: boolean;
  /** Mode PPN: `percentage` pakai `ppnRate` (%); `fixed` pakai `ppnAmount` (Rp/transaksi). */
  ppnMode: "percentage" | "fixed";
  ppnRate: number;
  /** Nominal PPN tetap (Rp) saat `ppnMode="fixed"`. */
  ppnAmount?: Rupiah;
  ppnIncluded: boolean;
}

export interface PaymentMethod {
  id: UUID;
  key: PaymentMethodKey;
  label: string;
  icon: string;
  isEnabled: boolean;
}

/** Satu rekening bank tujuan transfer manual (owner bisa mendaftarkan beberapa). */
export interface PaymentMethodTransferInfo {
  bankName?: string;
  accountNumber?: string;
  accountHolder?: string;
}

/**
 * Konfigurasi metode bayar per tenant (OWNER SETTING; DB owner: `payment_methods`).
 * `icon` TIDAK di sini — itu derivasi tampilan (mis. Ionicons mobile dipetakan dari `method`).
 * Semua metode diproses manual: tunai, QRIS statis (`qrisImageUrl`), atau transfer ke salah satu
 * rekening pada `transferAccounts`. Tanpa gateway online.
 */
export interface PaymentMethodConfig {
  method: PaymentMethodKey;
  label: string;
  isEnabled: boolean;
  qrisImageUrl?: string;
  transferAccounts?: PaymentMethodTransferInfo[];
}

export type MidtransEnvironment = "sandbox" | "production";

/**
 * Kredensial gateway Midtrans (BASE bersama). Dipakai dua konteks berbeda dengan instance terpisah:
 * owner POS in-store (DB owner `business_settings`) & admin gateway langganan SaaS
 * (DB master `payment_gateway_config`, yang menambah `merchantId`).
 */
export interface MidtransCredentials {
  enabled: boolean;
  environment: MidtransEnvironment;
  serverKey: string;
  clientKey: string;
  /** Merchant ID akun Midtrans (informasional; akun admin & owner TERPISAH). */
  merchantId: string;
}

export interface Discount {
  id: UUID;
  name: string;
  type: "percentage" | "fixed";
  value: number;
  minPurchase: Rupiah;
  isActive: boolean;
}

// ── Member & Piutang ────────────────────────────────────────────────
export interface MemberType {
  id: UUID;
  name: string;
  canCredit: boolean;
  /** Tenor kredit dalam hari (0 = tanpa kredit). */
  tenorDays: number;
  description?: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface Member {
  id: UUID;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  memberTypeId: UUID;
  /** Denormalisasi dari member_types (dikirim BE). */
  memberTypeName: string;
  canCredit: boolean;
  status: MemberStatus;
  /** Saldo piutang — dikomputasi BE dari debt_records. */
  totalDebt: Rupiah;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface DebtAllocation {
  debtRecordId: UUID;
  amount: Rupiah;
}

export interface DebtRecord {
  id: UUID;
  memberId: UUID;
  memberName: string;
  type: DebtEntryType;
  amount: Rupiah;
  note?: string;
  transactionId?: UUID;
  kasirId?: UUID;
  kasirName?: string;
  /** Hanya bermakna untuk type 'debt'. */
  outstanding?: Rupiah;
  status?: DebtStatus;
  dueDate?: ISODate;
  /** Hanya bermakna untuk type 'payment'. */
  method?: PaymentMethodKey;
  allocations?: DebtAllocation[];
  createdAt: ISODateString;
}

// ── Terminal (registrasi device per outlet) ─────────────────────────
/** Device fisik terdaftar di sebuah outlet; `code` ("01","02") jadi segmen pembeda kode dokumen. */
export interface Terminal {
  id: UUID;
  outletId: UUID;
  code: string;
  deviceFingerprint: string;
  label?: string;
}

// ── Shift & Transaksi ───────────────────────────────────────────────
export interface Shift {
  id: UUID;
  /** Kode dokumen device-authoritative, mis. "SH-01-160626-001" (terminal+seq lokal; BE simpan apa adanya). */
  code: string;
  kasirId: UUID;
  kasirName: string;
  outletId: UUID;
  outletName: string;
  openedAt: ISODateString;
  closedAt?: ISODateString;
  kasAwal: Rupiah;
  kasAkhir?: Rupiah;
  selisih?: Rupiah;
  txnCount: number;
  totalOmzet: Rupiah;
  status: ShiftStatus;
}

export interface TransactionItem {
  productId: UUID;
  productName: string;
  variantId: UUID;
  variantName?: string;
  qty: number;
  unit: string;
  hargaJual: Rupiah;
  hargaBeli?: Rupiah;
  subtotal: Rupiah;
  uomConversionId?: UUID | null;
  /** Catatan per-baris (snapshot) — mis. "tanpa gula". */
  note?: string;
}

export interface Transaction {
  id: UUID;
  code: string;
  createdAt: ISODateString;
  outletId: UUID;
  outletName: string;
  kasirId: UUID;
  kasirName: string;
  shiftId: UUID;
  memberId?: UUID;
  memberName?: string;
  discountId?: UUID;
  discountName?: string;
  items: TransactionItem[];
  subtotal: Rupiah;
  discount: Rupiah;
  tax: Rupiah;
  total: Rupiah;
  method: PaymentMethodKey;
  status: TransactionStatus;
  /** Alasan pembatalan (status cancel_requested/cancelled). */
  cancelReason?: string | null;
  cancelledAt?: ISODateString;
}

export interface BusinessSettings {
  businessName: string;
  ownerName?: string;
  email?: string;
  phone?: string;
  address?: string;
  logoUrl?: string;
  npwp?: string;
  ppnEnabled: boolean;
  ppnMode: "percentage" | "fixed";
  ppnRate: number;
  ppnAmount?: Rupiah;
  ppnIncluded: boolean;
}

export type ReportDate = ISODate;

export interface OtherIncome {
  id: UUID;
  source: string;
  description: string;
  amount: Rupiah;
  date: ISODate;
  createdAt: ISODateString;
}

export interface Expense {
  id: UUID;
  category: ExpenseCategory;
  description: string;
  amount: Rupiah;
  date: ISODate;
  outletId?: UUID;
  outletName?: string;
  createdAt: ISODateString;
}
