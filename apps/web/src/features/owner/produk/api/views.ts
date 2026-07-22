import "server-only";
import type { Category, Product, Uom, StockEntry, StockMovement, Outlet } from "@kasirmu/types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet } from "@/server/server-client";

export type ProdukTab = "produk" | "kategori" | "uom" | "stok";
export type StokView = "stok" | "riwayat";

export interface ProdukFilter {
  tab: ProdukTab;
  view: StokView;
  size: number;
  page: number;
  q?: string;
  cat?: string;
  status?: string;
  outlet?: string;
}

/** View model layar Produk & Stok. Hanya data tab aktif yang di-paginasi/diquery. */
export interface ProdukScreenView {
  filter: ProdukFilter;
  categories: Category[];
  uoms: Uom[];
  /** Katalog penuh (untuk dropdown modal stok masuk/keluar) — diisi saat tab stok. */
  allProducts: Product[];
  /** Stok penuh (untuk template opname) — diisi saat tab stok. */
  allStock: StockEntry[];
  /** Daftar outlet (untuk dropdown filter & modal opname) — diisi saat tab stok. */
  outlets: Outlet[];
  products: PageResponse<Product> | null;
  stock: PageResponse<StockEntry> | null;
  movements: PageResponse<StockMovement> | null;
}

const FULL = 100000;

export async function getProdukScreen(filter: ProdukFilter): Promise<ProdukScreenView> {
  // Semua request independen → kick off bersamaan, satu Promise.all.
  const catReq = serverApiGet<Category[]>("/api/categories");
  const uomReq = serverApiGet<Uom[]>("/api/uom");

  let productsReq: Promise<PageResponse<Product> | null> = Promise.resolve(null);
  let allProdReq: Promise<PageResponse<Product> | null> = Promise.resolve(null);
  let allStkReq: Promise<PageResponse<StockEntry> | null> = Promise.resolve(null);
  let stockReq: Promise<PageResponse<StockEntry> | null> = Promise.resolve(null);
  let movementsReq: Promise<PageResponse<StockMovement> | null> = Promise.resolve(null);
  let outletsReq: Promise<Outlet[] | null> = Promise.resolve(null);

  if (filter.tab === "produk") {
    const qs = new URLSearchParams({ page: String(filter.page), size: String(filter.size) });
    if (filter.q) qs.set("q", filter.q);
    if (filter.cat) qs.set("categoryId", filter.cat);
    if (filter.status) qs.set("status", filter.status);
    productsReq = serverApiGet<PageResponse<Product>>(`/api/products?${qs}`);
  } else if (filter.tab === "stok") {
    allProdReq = serverApiGet<PageResponse<Product>>(`/api/products?size=${FULL}`);
    allStkReq = serverApiGet<PageResponse<StockEntry>>(`/api/stock?size=${FULL}`);
    outletsReq = serverApiGet<Outlet[]>("/api/outlets/options");

    const qs = new URLSearchParams({ page: String(filter.page), size: String(filter.size) });
    if (filter.outlet) qs.set("outletId", filter.outlet);
    if (filter.view === "riwayat") {
      movementsReq = serverApiGet<PageResponse<StockMovement>>(`/api/stock/movements?${qs}`);
    } else {
      if (filter.q) qs.set("q", filter.q);
      if (filter.status) qs.set("status", filter.status);
      stockReq = serverApiGet<PageResponse<StockEntry>>(`/api/stock?${qs}`);
    }
  }

  const [categories, uoms, products, allProd, allStk, stock, movements, outlets] =
    await Promise.all([
      catReq,
      uomReq,
      productsReq,
      allProdReq,
      allStkReq,
      stockReq,
      movementsReq,
      outletsReq,
    ]);

  return {
    filter,
    categories: categories ?? [],
    uoms: uoms ?? [],
    allProducts: allProd?.content ?? [],
    allStock: allStk?.content ?? [],
    outlets: outlets ?? [],
    products,
    stock,
    movements,
  };
}
