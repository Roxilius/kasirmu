/**
 * Rekonsiliasi data mock saat pindah ke mode BE (lapisan mock-boundary,
 * saudara bootstrap/seed.ts — dihapus bersamaan saat BE rilis penuh).
 *
 * Masalah yang ditutup: device yang pernah jalan mode mock menyimpan row seed
 * (produk/member/transaksi "synced", dll) selamanya — pull sync hanya upsert,
 * tidak pernah menghapus. Rutin ini berjalan SEKALI: saat app start di mode BE
 * dan DB terdeteksi pernah di-seed mock → wipe seluruh data domain agar sync
 * pull mengisi ulang dari server. Idempoten alami: detektornya ikut terhapus.
 */
import { eq } from "drizzle-orm";
import { env } from "@/src/config/env";
import { db } from "@/src/db/client";
import {
  categories,
  uoms,
  products,
  productVariants,
  productBarcodes,
  productUomConversions,
  productWholesaleTiers,
  productStock,
  discounts,
  paymentMethods,
  taxConfig,
  memberTypes,
  members,
  debtRecords,
  debtAllocations,
  transactions,
  transactionItems,
  cartDraft,
  outbox,
  shift,
  syncMeta,
  documentSequences,
} from "@/src/db/schema";
import { settingsDao, SETTINGS_KEYS } from "@/src/db/dao";
import { MOCK_SEED_SENTINEL_PRODUCT_ID } from "@/src/data/mock/seed";

export function reconcileMockData(): void {
  if (env.useMock) return;

  // Deteksi: flag seeding (install baru) ATAU produk sentinel mock (install lama
  // yang ter-seed sebelum flag ada).
  const flagged = settingsDao.get(SETTINGS_KEYS.mockSeeded) === "1";
  const sentinel = db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.id, MOCK_SEED_SENTINEL_PRODUCT_ID))
    .get();
  if (!flagged && !sentinel) return;

  // Urutan anak → induk (aman walau FK SQLite tidak enforced).
  const domainTables = [
    transactionItems,
    transactions,
    debtAllocations,
    debtRecords,
    members,
    memberTypes,
    discounts,
    paymentMethods,
    taxConfig,
    productStock,
    productWholesaleTiers,
    productUomConversions,
    productBarcodes,
    productVariants,
    products,
    uoms,
    categories,
    cartDraft,
    outbox,
    shift,
    syncMeta,
    documentSequences,
  ];
  db.transaction((tx) => {
    for (const t of domainTables) tx.delete(t).run();
  });

  // Klaim terminal mock ("01") & outlet mock tak berlaku di BE → claim/pilih ulang.
  // Dipertahankan: deviceFingerprint (identitas device), rememberedEmail (kenyamanan),
  // sesi (ditangani cek token "mock-" di stores/restore.ts).
  settingsDao.remove(SETTINGS_KEYS.terminalId);
  settingsDao.remove(SETTINGS_KEYS.activeOutletId);
  settingsDao.remove(SETTINGS_KEYS.mockSeeded);
}
