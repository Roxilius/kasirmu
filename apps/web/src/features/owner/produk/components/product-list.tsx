"use client";

import { Edit2, Loader2, Package, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "@/shared/ui/pagination";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { Modal } from "@/features/owner/shared/components/modal";
import { COLORS, BRAND, BRAND_DARK, BRAND_LIGHT, ERR } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import { deleteProductAction } from "@/features/owner/produk/actions";
import type { ProdukFilter } from "@/features/owner/produk/api/views";
import type { Category, Product, Uom } from "@kasirmu/types";
import type { PageResponse } from "@/shared/api/response";
import { ProductForm } from "./product-form";

const STATUS_META = {
  active: { label: "Aktif", bg: BRAND_LIGHT, color: BRAND_DARK },
  inactive: { label: "Nonaktif", bg: COLORS.gray100, color: COLORS.gray500 },
};

/** SKU tampilan: produk 1 varian → SKU-nya; banyak varian → label jumlah. */
function skuDisplay(p: Product): string {
  return p.variants.length === 1 ? (p.variants[0]?.sku ?? "—") : `${p.variants.length} varian`;
}

/** Harga tampilan: satu harga bila seragam, atau rentang min–max antar varian. */
function priceDisplay(p: Product): string {
  const prices = p.variants.map((v) => v.hargaJual);
  if (prices.length === 0) return "—";
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? fmtRp(min) : `${fmtRp(min)} – ${fmtRp(max)}`;
}

type ModalMode = { type: "add" } | { type: "edit"; product: Product } | null;

export function ProductList({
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
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const products = data?.content ?? [];
  const meta = data?.metadata;

  const [search, setSearch] = useState(filter.q ?? "");
  const [modal, setModal] = useState<ModalMode>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const setParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === "") next.delete(k);
        else next.set(k, v);
      }
      if (!("page" in updates)) next.delete("page");
      startTransition(() => {
        router.push(next.toString() ? `${pathname}?${next}` : pathname);
      });
    },
    [params, pathname, router],
  );

  useEffect(() => {
    const handle = setTimeout(() => {
      if ((filter.q ?? "") !== search) setParams({ q: search || undefined });
    }, 350);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleFormSuccess = () => {
    setModal(null);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    await deleteProductAction(id);
    setConfirmDelete(null);
    router.refresh();
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-2 mb-4 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama atau SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-[12px] border border-gray-200 rounded-md w-full focus:outline-none focus:border-gray-400"
          />
        </div>
        <SearchableSelect
          className="min-w-36"
          value={filter.cat ?? ""}
          onChange={(v) => setParams({ cat: v || undefined })}
          options={[
            { value: "", label: "Semua Kategori" },
            ...categories.map((c) => ({ value: c.id, label: c.name })),
          ]}
        />
        <SearchableSelect
          className="min-w-36"
          value={filter.status ?? ""}
          onChange={(v) => setParams({ status: v || undefined })}
          options={[
            { value: "", label: "Semua Status" },
            { value: "active", label: "Aktif" },
            { value: "inactive", label: "Nonaktif" },
          ]}
        />
        <button
          type="button"
          onClick={() => setModal({ type: "add" })}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-white rounded-md ml-auto"
          style={{ background: BRAND }}
        >
          <Plus size={13} /> Tambah Produk
        </button>
      </div>

      {/* Table */}
      {isPending ? (
        <div className="flex items-center justify-center h-32 gap-2 text-[13px] text-gray-400">
          <Loader2 size={14} className="animate-spin" /> Memuat...
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg flex flex-col items-center justify-center py-14 text-center">
          <Package size={32} className="text-gray-300 mb-2" />
          <div className="text-[13px] text-gray-500">Belum ada produk</div>
          <button
            type="button"
            onClick={() => setModal({ type: "add" })}
            className="mt-3 text-[12px] font-medium"
            style={{ color: BRAND }}
          >
            + Tambah produk pertama
          </button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    SKU
                  </th>
                  <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Nama Produk
                  </th>
                  <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Kategori
                  </th>
                  <th className="text-right px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Harga Jual
                  </th>
                  <th className="text-center px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Status
                  </th>
                  <th className="px-4 py-3 w-20" />
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const stm = STATUS_META[p.status];
                  return (
                    <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-500 font-mono">{skuDisplay(p)}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{p.name}</div>
                        {p.variants.length > 1 && (
                          <div className="text-[10px] text-gray-400">
                            {p.variants.length} varian
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{p.categoryName}</td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900">
                        {priceDisplay(p)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className="inline-flex text-[10px] font-medium px-2 py-0.5 rounded-full"
                          style={{ background: stm.bg, color: stm.color }}
                        >
                          {stm.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            type="button"
                            onClick={() => setModal({ type: "edit", product: p })}
                            className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-700"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(p.id)}
                            className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {meta && (
            <Pagination
              total={meta.totalElements}
              page={meta.page + 1}
              pageSize={meta.size}
              onChange={(p1) => setParams({ page: String(p1 - 1) })}
            />
          )}
        </div>
      )}

      {/* Product Modal (add / edit) */}
      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.type === "edit" ? "Edit Produk" : "Tambah Produk Baru"}
        subtitle={modal?.type === "edit" ? modal.product.name : undefined}
        size="max-w-2xl"
      >
        <ProductForm
          initial={modal?.type === "edit" ? modal.product : undefined}
          categories={categories}
          uoms={uoms}
          onSuccess={handleFormSuccess}
          onCancel={() => setModal(null)}
        />
      </Modal>

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl p-6 w-80 shadow-xl">
            <div className="text-[15px] font-medium text-gray-900 mb-2">Hapus Produk?</div>
            <p className="text-[13px] text-gray-500 mb-4">
              Produk yang dihapus tidak bisa dikembalikan.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleDelete(confirmDelete)}
                className="flex-1 py-2 text-[13px] font-medium text-white rounded-lg"
                style={{ background: ERR }}
              >
                Hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2 text-[13px] border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
