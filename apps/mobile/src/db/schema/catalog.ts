import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

// Katalog = cache baca (pull dari backend; SDD §7.1). VARIANT-CENTRIC (selaras DB owner):
// atribut jual (sku/harga/barcode/grosir) ada di product_variants; stok per varian.
export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
});

export const uoms = sqliteTable("uoms", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
});

// Produk = pengelompok. Tanpa harga/stok/barcode (semuanya di varian).
export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  imageUrl: text("image_url"),
  categoryId: text("category_id").notNull(),
  categoryName: text("category_name").notNull(),
  unit: text("unit").notNull(),
  baseUomId: text("base_uom_id").notNull(),
  status: text("status").$type<"active" | "inactive">().notNull(),
  deskripsi: text("deskripsi"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

// Varian = unit jual: pemegang SKU, harga jual/beli, template stok minimum.
export const productVariants = sqliteTable("product_variants", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull(),
  name: text("name").notNull(),
  sku: text("sku").notNull(),
  hargaJual: integer("harga_jual").notNull(),
  hargaBeli: integer("harga_beli").notNull(),
  stokMinimum: integer("stok_minimum").notNull(),
});

// Barcode multi per VARIAN (satu is_primary).
export const productBarcodes = sqliteTable("product_barcodes", {
  id: text("id").primaryKey(),
  variantId: text("variant_id").notNull(),
  code: text("code").notNull(),
  isPrimary: integer("is_primary", { mode: "boolean" }).notNull(),
});

// Konversi satuan per PRODUK (berlaku semua varian), harga jual & beli sendiri.
export const productUomConversions = sqliteTable("product_uom_conversions", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull(),
  name: text("name").notNull(),
  factor: integer("factor").notNull(),
  hargaJual: integer("harga_jual").notNull(),
  hargaBeli: integer("harga_beli").notNull(),
});

// Tier grosir per VARIAN.
export const productWholesaleTiers = sqliteTable("product_wholesale_tiers", {
  id: text("id").primaryKey(),
  variantId: text("variant_id").notNull(),
  minQty: integer("min_qty").notNull(),
  hargaJual: integer("harga_jual").notNull(),
});

// Stok berjalan per VARIAN. Cache device selalu scoped ke outlet AKTIF kasir
// (BE pull /products?since= sudah ter-scope outlet), jadi cukup kunci variantId.
export const productStock = sqliteTable("product_stock", {
  variantId: text("variant_id").primaryKey(),
  stokSaat: integer("stok_saat").notNull(),
  stokMinimum: integer("stok_minimum").notNull(),
});

export const productsRelations = relations(products, ({ many }) => ({
  variants: many(productVariants),
  uomConversions: many(productUomConversions),
}));

export const variantsRelations = relations(productVariants, ({ many }) => ({
  barcodes: many(productBarcodes),
  wholesalePrices: many(productWholesaleTiers),
}));

export const discounts = sqliteTable("discounts", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").$type<"percentage" | "fixed">().notNull(),
  value: integer("value").notNull(),
  minPurchase: integer("min_purchase").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).notNull(),
});

export const paymentMethods = sqliteTable("payment_methods", {
  id: text("id").primaryKey(),
  key: text("key").notNull(),
  label: text("label").notNull(),
  isEnabled: integer("is_enabled", { mode: "boolean" }).notNull(),
  // Owner setting: "manual" | "midtrans". Menentukan apakah UI pembayaran custom Midtrans dipakai.
  mode: text("mode").$type<"manual" | "midtrans">().notNull().default("manual"),
  // Daftar bank VA Midtrans (JSON array string, mis. ["bca","bni"]) — hanya untuk mode midtrans transfer.
  midtransVaBanks: text("midtrans_va_banks"),
});

/** Kredensial publik Midtrans owner (single-row id "default"). TANPA serverKey (keamanan).
 *  `apiBaseUrl` = endpoint Midtrans dari BE/mock (FE tak menurunkan URL sendiri). */
export const midtransConfig = sqliteTable("midtrans_config", {
  id: text("id").primaryKey(),
  enabled: integer("enabled", { mode: "boolean" }).notNull(),
  apiBaseUrl: text("api_base_url").notNull(),
  clientKey: text("client_key").notNull(),
});

/** Konfig pajak single-row (id tetap "default"). */
export const taxConfig = sqliteTable("tax_config", {
  id: text("id").primaryKey(),
  ppnEnabled: integer("ppn_enabled", { mode: "boolean" }).notNull(),
  ppnMode: text("ppn_mode").notNull(), // "percentage" | "fixed"
  ppnRate: integer("ppn_rate").notNull(),
  ppnAmount: integer("ppn_amount").notNull(), // nominal tetap saat mode=fixed
  ppnIncluded: integer("ppn_included", { mode: "boolean" }).notNull(),
});

export type ProductRow = typeof products.$inferSelect;
export type ProductVariantRow = typeof productVariants.$inferSelect;
export type ProductBarcodeRow = typeof productBarcodes.$inferSelect;
export type ProductUomConversionRow = typeof productUomConversions.$inferSelect;
export type ProductWholesaleTierRow = typeof productWholesaleTiers.$inferSelect;
export type ProductStockRow = typeof productStock.$inferSelect;
export type PaymentMethodRow = typeof paymentMethods.$inferSelect;
export type MidtransConfigRow = typeof midtransConfig.$inferSelect;
