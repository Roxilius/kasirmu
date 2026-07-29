import { eq, inArray, sql } from "drizzle-orm";
import type { Product, TaxConfig } from "@kasirmu/types";
import type { CatalogPort } from "@/src/core/ports";
import { db } from "../client";
import {
  products,
  productVariants,
  productBarcodes,
  productUomConversions,
  productWholesaleTiers,
  productStock,
  taxConfig,
  type ProductRow,
  type ProductVariantRow,
  type ProductBarcodeRow,
  type ProductUomConversionRow,
  type ProductWholesaleTierRow,
} from "../schema";

function groupBy<T, K>(rows: T[], key: (r: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const r of rows) {
    const k = key(r);
    const arr = map.get(k) ?? [];
    arr.push(r);
    map.set(k, arr);
  }
  return map;
}

/** Rakit Product kanonik (variant-centric) dari baris produk + anak-anaknya. */
export const toProduct = (
  row: ProductRow,
  variants: ProductVariantRow[],
  barcodesByVariant: Map<string, ProductBarcodeRow[]>,
  wholesaleByVariant: Map<string, ProductWholesaleTierRow[]>,
  uoms: ProductUomConversionRow[],
): Product => ({
  id: row.id,
  name: row.name,
  imageUrl: row.imageUrl ?? undefined,
  categoryId: row.categoryId,
  categoryName: row.categoryName,
  unit: row.unit,
  baseUomId: row.baseUomId,
  status: row.status,
  deskripsi: row.deskripsi ?? undefined,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  variants: variants.map((v) => ({
    id: v.id,
    name: v.name,
    sku: v.sku,
    hargaJual: v.hargaJual,
    hargaBeli: v.hargaBeli,
    stokMinimum: v.stokMinimum,
    barcodes: (barcodesByVariant.get(v.id) ?? []).map((b) => ({
      id: b.id,
      code: b.code,
      isPrimary: b.isPrimary,
    })),
    wholesalePrices: (wholesaleByVariant.get(v.id) ?? []).map((w) => ({
      id: w.id,
      minQty: w.minQty,
      hargaJual: w.hargaJual,
    })),
  })),
  uomConversions: uoms.map((u) => ({
    id: u.id,
    name: u.name,
    factor: u.factor,
    hargaJual: u.hargaJual,
    hargaBeli: u.hargaBeli,
  })),
});

function assemble(row: ProductRow | undefined): Product | null {
  if (!row) return null;
  const variants = db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, row.id))
    .all();
  const variantIds = variants.map((v) => v.id);
  const barcodes = variantIds.length
    ? db.select().from(productBarcodes).where(inArray(productBarcodes.variantId, variantIds)).all()
    : [];
  const wholesale = variantIds.length
    ? db
        .select()
        .from(productWholesaleTiers)
        .where(inArray(productWholesaleTiers.variantId, variantIds))
        .all()
    : [];
  const uoms = db
    .select()
    .from(productUomConversions)
    .where(eq(productUomConversions.productId, row.id))
    .all();
  return toProduct(
    row,
    variants,
    groupBy(barcodes, (b) => b.variantId),
    groupBy(wholesale, (w) => w.variantId),
    uoms,
  );
}

function getById(id: string): Product | null {
  return assemble(db.select().from(products).where(eq(products.id, id)).get());
}

/** Cari produk via barcode VARIAN (scan). */
function getByBarcode(code: string): Product | null {
  const bc = db.select().from(productBarcodes).where(eq(productBarcodes.code, code.trim())).get();
  if (!bc) return null;
  const variant = db
    .select()
    .from(productVariants)
    .where(eq(productVariants.id, bc.variantId))
    .get();
  if (!variant) return null;
  return getById(variant.productId);
}

// ── Stok (per varian; cache = outlet aktif) ─────────────────────────
function getVariantStock(variantId: string): number {
  return (
    db.select().from(productStock).where(eq(productStock.variantId, variantId)).get()?.stokSaat ?? 0
  );
}

/** Stok total sebuah produk = jumlah stok semua variannya. */
function getProductStock(productId: string): number {
  const variants = db
    .select({ id: productVariants.id })
    .from(productVariants)
    .where(eq(productVariants.productId, productId))
    .all();
  return variants.reduce((s, v) => s + getVariantStock(v.id), 0);
}

/** Kurangi/tambah stok varian (atomik di DB). */
function adjustStock(variantId: string, deltaUnits: number): void {
  db.update(productStock)
    .set({ stokSaat: sql`${productStock.stokSaat} + ${deltaUnits}` })
    .where(eq(productStock.variantId, variantId))
    .run();
}

/** Set/replace stok varian (seed & pull /stock). */
function setStock(variantId: string, stokSaat: number, stokMinimum: number): void {
  db.insert(productStock)
    .values({ variantId, stokSaat, stokMinimum })
    .onConflictDoUpdate({ target: productStock.variantId, set: { stokSaat, stokMinimum } })
    .run();
}

const DEFAULT_TAX: TaxConfig = {
  ppnEnabled: false,
  ppnMode: "percentage",
  ppnRate: 0,
  ppnAmount: 0,
  ppnIncluded: false,
};

function getTax(): TaxConfig {
  const row = db.select().from(taxConfig).where(eq(taxConfig.id, "default")).get();
  return row
    ? {
        ppnEnabled: row.ppnEnabled,
        ppnMode: row.ppnMode === "fixed" ? "fixed" : "percentage",
        ppnRate: row.ppnRate,
        ppnAmount: row.ppnAmount,
        ppnIncluded: row.ppnIncluded,
      }
    : DEFAULT_TAX;
}

/** Tulis produk + anak (varian/barcode/grosir/uom) atomik — dipakai seed & pull sync. */
function insertProduct(p: Product): void {
  db.transaction((t) => {
    t.insert(products)
      .values({
        id: p.id,
        name: p.name,
        imageUrl: p.imageUrl ?? null,
        categoryId: p.categoryId,
        categoryName: p.categoryName,
        unit: p.unit,
        baseUomId: p.baseUomId,
        status: p.status,
        deskripsi: p.deskripsi ?? null,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      })
      .run();
    for (const v of p.variants) {
      t.insert(productVariants)
        .values({
          id: v.id,
          productId: p.id,
          name: v.name,
          sku: v.sku,
          hargaJual: v.hargaJual,
          hargaBeli: v.hargaBeli,
          stokMinimum: v.stokMinimum,
        })
        .run();
      if (v.barcodes.length)
        t.insert(productBarcodes)
          .values(
            v.barcodes.map((b) => ({
              id: b.id,
              variantId: v.id,
              code: b.code,
              isPrimary: b.isPrimary,
            })),
          )
          .run();
      if (v.wholesalePrices.length)
        t.insert(productWholesaleTiers)
          .values(
            v.wholesalePrices.map((w) => ({
              id: w.id,
              variantId: v.id,
              minQty: w.minQty,
              hargaJual: w.hargaJual,
            })),
          )
          .run();
    }
    if (p.uomConversions.length)
      t.insert(productUomConversions)
        .values(
          p.uomConversions.map((u) => ({
            id: u.id,
            productId: p.id,
            name: u.name,
            factor: u.factor,
            hargaJual: u.hargaJual,
            hargaBeli: u.hargaBeli,
          })),
        )
        .run();
  });
}

/** Upsert produk hasil pull sync (replace per-produk + anak; stok dikelola terpisah). */
function upsertProducts(list: Product[]): void {
  for (const p of list) {
    const variantIds = db
      .select({ id: productVariants.id })
      .from(productVariants)
      .where(eq(productVariants.productId, p.id))
      .all()
      .map((v) => v.id);
    if (variantIds.length) {
      db.delete(productBarcodes).where(inArray(productBarcodes.variantId, variantIds)).run();
      db.delete(productWholesaleTiers)
        .where(inArray(productWholesaleTiers.variantId, variantIds))
        .run();
    }
    db.delete(productVariants).where(eq(productVariants.productId, p.id)).run();
    db.delete(productUomConversions).where(eq(productUomConversions.productId, p.id)).run();
    db.delete(products).where(eq(products.id, p.id)).run();
    insertProduct(p);
  }
}

export const catalogDao = {
  getById,
  getByBarcode,
  getVariantStock,
  getProductStock,
  adjustStock,
  setStock,
  getTax,
  insertProduct,
  upsertProducts,
} satisfies CatalogPort & Record<string, unknown>;
