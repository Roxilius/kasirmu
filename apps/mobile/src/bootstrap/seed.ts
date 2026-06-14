import { env } from "@/src/config/env";
import { db } from "@/src/db/client";
import { catalogDao, debtDao, transactionsDao } from "@/src/db/dao";
import {
  categories,
  uoms,
  products,
  discounts,
  paymentMethods,
  midtransConfig,
  taxConfig,
  memberTypes,
  members,
} from "@/src/db/schema";
import {
  CATEGORIES,
  UOMS,
  PRODUCTS,
  PRODUCT_STOCK,
  DISCOUNTS,
  PAYMENT_METHODS_CONFIG,
  MIDTRANS_CONFIG,
  TAX_CONFIG,
  MEMBER_TYPES,
  MEMBERS,
  DEBT_RECORDS,
  generateTransactions,
} from "@/src/data/mock/seed";

/**
 * Semai DB dari mock HANYA saat `env.useMock` & DB masih kosong. Saat backend
 * aktif (EXPO_PUBLIC_API_BASE_URL diisi) seeding dilewati — data datang dari sync.
 * Idempoten: tak menimpa bila sudah ada isi.
 */
export function seedDatabase(): void {
  if (!env.useMock) return;
  const seeded = db.select({ id: products.id }).from(products).limit(1).all();
  if (seeded.length > 0) return;

  db.insert(categories).values(CATEGORIES).run();
  db.insert(uoms).values(UOMS).run();
  for (const p of PRODUCTS) catalogDao.insertProduct(p);
  for (const s of PRODUCT_STOCK) catalogDao.setStock(s.variantId, s.stokSaat, s.stokMinimum);
  db.insert(discounts).values(DISCOUNTS).run();
  db.insert(paymentMethods).values(PAYMENT_METHODS_CONFIG).run();
  db.insert(midtransConfig).values(MIDTRANS_CONFIG).run();
  db.insert(taxConfig).values({ id: "default", ...TAX_CONFIG, ppnAmount: TAX_CONFIG.ppnAmount ?? 0 }).run();
  db.insert(memberTypes).values(MEMBER_TYPES).run();
  db.insert(members).values(MEMBERS).run();
  for (const rec of DEBT_RECORDS) debtDao.insertRaw(rec);
  // Transaksi historis = sudah tersinkron (bukan antrian outbox) → synced true.
  for (const tx of generateTransactions()) transactionsDao.insert({ ...tx, synced: true });
}
