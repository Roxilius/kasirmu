import "server-only";
import type { Category, Product, ProductVariant, UomConversion, Uom } from "@kasirmu/types";
import type { ProductInput } from "../types";
import { MOCK_CATEGORIES, MOCK_PRODUCTS, MOCK_UOMS } from "./_mock/product";
import { mockStore, setAll } from "@/server/mock-store";

function uuid(): string {
  return crypto.randomUUID();
}

/** Konflik SKU (manual duplikat) — route memetakannya ke HTTP 409. */
export class SkuConflictError extends Error {
  constructor(public readonly sku: string) {
    super(`Kode SKU "${sku}" sudah dipakai.`);
    this.name = "SkuConflictError";
  }
}

function skuInitials(name: string): string {
  const words = name.trim().toUpperCase().split(/\s+/).filter(Boolean);
  return (
    words
      .slice(0, 3)
      .map((w) => w[0])
      .join("") || "PRD"
  );
}

/** Generate SKU unik: inisial nama + nomor (+ suffix nama varian bila bukan "Default"). */
function genVariantSku(productName: string, variantName: string, taken: Set<string>): string {
  const prefix = skuInitials(productName);
  const suffix =
    variantName && variantName.trim().toLowerCase() !== "default"
      ? "-" +
        variantName
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, "")
          .slice(0, 3)
      : "";
  let n = 1;
  let sku = `${prefix}-${String(n).padStart(3, "0")}${suffix}`;
  while (taken.has(sku)) sku = `${prefix}-${String(++n).padStart(3, "0")}${suffix}`;
  return sku;
}

/**
 * Map varian input → ProductVariant tersimpan (id di-generate). Stok awal tidak
 * diisi saat create produk — pengisian stok dilakukan per outlet via Stok Masuk/Opname.
 * Otoritas SKU = server (Opsi A):
 *  - `sku` kosong → generate unik (anti-bentrok).
 *  - `sku` diisi → validasi unik; bila sudah dipakai → SkuConflictError (409).
 */
function buildVariants(data: ProductInput, taken: Set<string>): ProductVariant[] {
  return data.variants.map((v) => {
    let sku = (v.sku ?? "").trim();
    if (!sku) sku = genVariantSku(data.name, v.name, taken);
    else if (taken.has(sku)) throw new SkuConflictError(sku);
    taken.add(sku);
    return {
      id: v.id || uuid(),
      name: v.name,
      sku,
      barcodes: v.barcodes.map((b) => ({ id: uuid(), code: b.code, isPrimary: b.isPrimary })),
      hargaJual: v.hargaJual,
      hargaBeli: v.hargaBeli,
      wholesalePrices: v.wholesalePrices.map((w) => ({
        id: uuid(),
        minQty: w.minQty,
        hargaJual: w.hargaJual,
      })),
      stokMinimum: v.stokMinimum,
    };
  });
}

function toUomConversion(u: Omit<UomConversion, "id">): UomConversion {
  return {
    id: uuid(),
    name: u.name,
    factor: u.factor,
    hargaJual: u.hargaJual,
    hargaBeli: u.hargaBeli,
  };
}

// In-memory store (persist antar-request via globalThis — lihat mockStore).
const store = mockStore("owner:produk", () => ({
  products: [...MOCK_PRODUCTS],
  categories: [...MOCK_CATEGORIES],
  uoms: [...MOCK_UOMS],
}));
const products = store.products;
const categories = store.categories;
const uoms = store.uoms;

// ---- Products ----

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getProductById(id: string): Promise<Product | null> {
  return products.find((p) => p.id === id) ?? null;
}

export async function createProduct(data: ProductInput): Promise<Product> {
  const now = new Date().toISOString();
  const product: Product = {
    id: uuid(),
    name: data.name,
    categoryId: data.categoryId,
    categoryName: data.categoryName,
    unit: data.unit,
    baseUomId: data.baseUomId,
    status: data.status,
    variants: buildVariants(data, new Set(products.flatMap((p) => p.variants.map((v) => v.sku)))),
    uomConversions: data.uomConversions.map(toUomConversion),
    deskripsi: data.deskripsi,
    createdAt: now,
    updatedAt: now,
  };
  setAll(products, [...products, product]);
  // update category productCount
  setAll(
    categories,
    categories.map((c) =>
      c.id === data.categoryId ? { ...c, productCount: c.productCount + 1 } : c,
    ),
  );
  return product;
}

export async function updateProduct(id: string, data: ProductInput): Promise<Product | null> {
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const updated: Product = {
    ...products[idx],
    name: data.name,
    categoryId: data.categoryId,
    categoryName: data.categoryName,
    unit: data.unit,
    baseUomId: data.baseUomId,
    status: data.status,
    // SKU varian produk lain = "taken"; SKU produk ini sendiri boleh dipertahankan.
    variants: buildVariants(
      data,
      new Set(products.filter((p) => p.id !== id).flatMap((p) => p.variants.map((v) => v.sku))),
    ),
    uomConversions: data.uomConversions.map(toUomConversion),
    deskripsi: data.deskripsi,
    updatedAt: new Date().toISOString(),
  };
  setAll(
    products,
    products.map((p) => (p.id === id ? updated : p)),
  );
  return updated;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const before = products.length;
  setAll(
    products,
    products.filter((p) => p.id !== id),
  );
  return products.length < before;
}

// ---- Categories ----

export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function createCategory(name: string): Promise<Category> {
  const cat: Category = { id: uuid(), name, productCount: 0 };
  setAll(categories, [...categories, cat]);
  return cat;
}

export async function updateCategory(id: string, name: string): Promise<Category | null> {
  const idx = categories.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  const updated: Category = { ...categories[idx], name };
  setAll(
    categories,
    categories.map((c) => (c.id === id ? updated : c)),
  );
  return updated;
}

export async function deleteCategory(id: string): Promise<boolean> {
  const before = categories.length;
  setAll(
    categories,
    categories.filter((c) => c.id !== id),
  );
  return categories.length < before;
}

// ---- UOMs ----

export async function getUoms(): Promise<Uom[]> {
  return uoms;
}

export async function createUom(name: string): Promise<Uom> {
  const uom: Uom = { id: uuid(), name, productCount: 0 };
  setAll(uoms, [...uoms, uom]);
  return uom;
}

export async function updateUom(id: string, name: string): Promise<Uom | null> {
  const idx = uoms.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  const updated: Uom = { ...uoms[idx], name };
  setAll(
    uoms,
    uoms.map((u) => (u.id === id ? updated : u)),
  );
  return updated;
}

export async function deleteUom(id: string): Promise<boolean> {
  const before = uoms.length;
  setAll(
    uoms,
    uoms.filter((u) => u.id !== id),
  );
  return uoms.length < before;
}
