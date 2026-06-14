"use client";

import type { Category, Product, Uom } from "@kasirmu/types";
import type { PageResponse } from "@/shared/api/response";
import type { ProdukFilter } from "../api/views";
import { ProductList } from "./product-list";

export function TabProduk({
  data,
  categories,
  uoms,
  filter,
}: {
  data: PageResponse<Product> | null;
  categories: Category[];
  uoms: Uom[];
  filter: ProdukFilter;
}) {
  return <ProductList data={data} categories={categories} uoms={uoms} filter={filter} />;
}
