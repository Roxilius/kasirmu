"use client";

import type { Category } from "@kasirmu/types";
import { KategoriManager } from "./kategori-manager";

export function TabKategori({ categories }: { categories: Category[] }) {
  return <KategoriManager categories={categories} />;
}
