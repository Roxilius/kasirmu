"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { COLORS, BRAND } from "@/shared/lib/theme";
import type { ProdukScreenView, ProdukTab } from "../api/views";
import { TabProduk } from "./tab-produk";
import { TabKategori } from "./tab-kategori";
import { TabUom } from "./tab-uom";
import { TabStok } from "./tab-stok";

const TABS: { id: ProdukTab; label: string }[] = [
  { id: "produk", label: "Produk" },
  { id: "kategori", label: "Kategori" },
  { id: "uom", label: "UOM" },
  { id: "stok", label: "Manajemen Stok" },
];

export function ProdukTabs({ data }: { data: ProdukScreenView }) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const active = data.filter.tab;

  const switchTab = (id: ProdukTab) => {
    startTransition(() => {
      router.push(id === "produk" ? pathname : `${pathname}?tab=${id}`);
    });
  };

  return (
    <>
      <div className="flex gap-1 border-b border-gray-200 mt-4 mb-5 overflow-x-auto overflow-y-hidden whitespace-nowrap">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchTab(t.id)}
            className="px-3 py-2 text-[13px] font-medium border-b-2 -mb-px transition"
            style={
              active === t.id
                ? { borderColor: BRAND, color: BRAND }
                : { borderColor: "transparent", color: COLORS.gray500 }
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {active === "produk" && (
        <TabProduk
          data={data.products}
          categories={data.categories}
          uoms={data.uoms}
          filter={data.filter}
        />
      )}
      {active === "kategori" && <TabKategori categories={data.categories} />}
      {active === "uom" && <TabUom uoms={data.uoms} />}
      {active === "stok" && (
        <TabStok
          stock={data.stock}
          movements={data.movements}
          allProducts={data.allProducts}
          allStock={data.allStock}
          outlets={data.outlets}
          filter={data.filter}
        />
      )}
    </>
  );
}
