// Data mock KasirMu (in-memory). Money = integer Rupiah.
// SATU sumber bersama dengan web = @kasirmu/mock (katalog, outlet, member, debt, diskon, transaksi)
// agar data awal web & mobile IDENTIK. Lihat docs/domain-layering.md.
// Lapisan seed ini hanya dipakai saat env.useMock (bootstrap/seed.ts) — kode runtime tak mengimpor mock.
import type { ISODateString, TaxConfig, Transaction } from "@kasirmu/types";
import {
  MOCK_PRODUCTS,
  MOCK_CATEGORIES,
  MOCK_UOMS,
  MOCK_OUTLETS,
  MOCK_MEMBER_TYPES,
  MOCK_MEMBERS,
  MOCK_DEBT_RECORDS,
  MOCK_DISCOUNTS,
  MOCK_PAYMENT_METHODS,
  MOCK_MIDTRANS,
  MOCK_BUSINESS_SETTINGS,
  midtransApiBase,
  createMockTransactions,
} from "@kasirmu/mock";
import type { PaymentMethodRow, MidtransConfigRow } from "@/src/db/schema";
import { midtransPublicToRow, paymentConfigToRow } from "@/src/shared/lib/payment-config";

/** UUID v4-format deterministik dari sebuah seed string (untuk data mock lokal). */
export function uid(seed: string): string {
  let h = 0x811c9dc5 >>> 0;
  const bytes: number[] = [];
  for (let i = 0; i < 32; i++) {
    h ^= seed.charCodeAt(i % seed.length) + i * 7;
    h = Math.imul(h, 0x01000193) >>> 0;
    bytes.push(h & 0xff);
  }
  const hex = bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    "4" + hex.slice(13, 16),
    "8" + hex.slice(17, 20),
    hex.slice(20, 32),
  ].join("-");
}

export const daysAgo = (n: number): ISODateString => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

// Outlet = sumber bersama @kasirmu/mock (ID_OUTLET_*) — sama dengan web & referensi transaksi mock.
export const OUTLETS = MOCK_OUTLETS;

// ── KATALOG (kanonik bersama dari @kasirmu/mock) ────────────────────
// Kategori = hanya {id, name} (selaras DB owner; tanpa icon/warna tampilan).
export const CATEGORIES = MOCK_CATEGORIES.map((c) => ({ id: c.id, name: c.name }));

export const UOMS = MOCK_UOMS.map((u) => ({ id: u.id, name: u.name }));

export const PRODUCTS = MOCK_PRODUCTS;

// Stok awal per varian (cache mobile = outlet aktif). Produk inactive → 0; selain itu stokMinimum × 6.
export interface SeedStock {
  variantId: string;
  stokSaat: number;
  stokMinimum: number;
}
export const PRODUCT_STOCK: SeedStock[] = MOCK_PRODUCTS.flatMap((p) =>
  p.variants.map((v) => ({
    variantId: v.id,
    stokSaat: p.status === "inactive" ? 0 : v.stokMinimum * 6,
    stokMinimum: v.stokMinimum,
  })),
);

export const TAX_CONFIG: TaxConfig = {
  ppnEnabled: MOCK_BUSINESS_SETTINGS.ppnEnabled,
  ppnMode: MOCK_BUSINESS_SETTINGS.ppnMode,
  ppnRate: MOCK_BUSINESS_SETTINGS.ppnRate,
  ppnAmount: MOCK_BUSINESS_SETTINGS.ppnAmount ?? 0,
  ppnIncluded: MOCK_BUSINESS_SETTINGS.ppnIncluded,
};

// Metode bayar & kredensial Midtrans = derivasi dari owner setting BERSAMA (@kasirmu/mock) via
// transform yang SAMA dengan sync engine (lib/payment-config). serverKey TIDAK ikut ke device.
export const PAYMENT_METHODS_CONFIG: PaymentMethodRow[] = MOCK_PAYMENT_METHODS.map(paymentConfigToRow);

export const MIDTRANS_CONFIG: MidtransConfigRow = midtransPublicToRow({
  enabled: MOCK_MIDTRANS.enabled,
  apiBaseUrl: midtransApiBase(MOCK_MIDTRANS.environment),
  clientKey: MOCK_MIDTRANS.clientKey,
});

// Diskon = sumber bersama @kasirmu/mock (sama dengan web).
export const DISCOUNTS = MOCK_DISCOUNTS;

// Tipe member & member = sumber bersama @kasirmu/mock, dipetakan ke kolom SQLite mobile (subset).
export const MEMBER_TYPES = MOCK_MEMBER_TYPES.map((t) => ({
  id: t.id,
  name: t.name,
  canCredit: t.canCredit,
  tenorDays: t.tenorDays,
}));

// Tipe member non-kredit (untuk pelanggan "Umum" walk-in).
const RETAIL_TYPE = MOCK_MEMBER_TYPES.find((t) => !t.canCredit) ?? MOCK_MEMBER_TYPES[0]!;

export const MEMBERS = [
  // "Umum" = pelanggan walk-in: DEFAULT POS device-local (bukan member DB nyata; web tak menampilkannya).
  {
    id: "00000000-0000-4000-8000-000000000000",
    clientMemberId: null,
    name: "Umum",
    phone: "-",
    email: "",
    address: "",
    memberTypeId: RETAIL_TYPE.id,
    memberTypeName: RETAIL_TYPE.name,
    canCredit: false,
    status: "active" as const,
    totalDebt: 0,
  },
  ...MOCK_MEMBERS.map((m) => ({
    id: m.id,
    clientMemberId: null,
    name: m.name,
    phone: m.phone,
    email: m.email ?? "",
    address: m.address ?? "",
    memberTypeId: m.memberTypeId,
    memberTypeName: m.memberTypeName,
    canCredit: m.canCredit,
    status: m.status,
    totalDebt: m.totalDebt,
  })),
];

export const DEBT_RECORDS = MOCK_DEBT_RECORDS;

/** Transaksi seed = sumber bersama @kasirmu/mock (deterministik, IDENTIK dengan web). */
export function generateTransactions(): Transaction[] {
  return createMockTransactions(new Date());
}
