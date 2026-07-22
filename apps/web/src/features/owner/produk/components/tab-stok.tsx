"use client";

import {
  ArrowDownCircle,
  ArrowUpCircle,
  ClipboardCheck,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import { useCallback, useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { STOCK_OUT_REASON_LABELS } from "@kasirmu/constants";
import {
  COLORS,
  BRAND,
  BRAND_DARK,
  BRAND_LIGHT,
  ERR,
  ERR_BG,
  WARN,
  WARN_BG,
} from "@/shared/lib/theme";
import type { Product, StockEntry, StockMovement, StockMovementType, Outlet } from "@kasirmu/types";
import type { PageResponse } from "@/shared/api/response";
import type { ProdukFilter, StokView } from "../api/views";
import { Pagination } from "@/shared/ui/pagination";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { StockInModal } from "@/features/owner/stok/components/stock-in-modal";
import { StockOutModal } from "@/features/owner/stok/components/stock-out-modal";
import { OpnameModal } from "./opname-modal";

const STATUS_META = {
  ok: { label: "OK", bg: BRAND_LIGHT, color: BRAND_DARK },
  low: { label: "Menipis", bg: WARN_BG, color: WARN },
  empty: { label: "Habis", bg: ERR_BG, color: ERR },
};

const STATUS_FILTER_OPTIONS = [
  { value: "", label: "Semua Status" },
  { value: "ok", label: "OK" },
  { value: "low", label: "Menipis" },
  { value: "empty", label: "Habis" },
] as const;

const MOVEMENT_META: Record<StockMovementType, { label: string; bg: string; color: string }> = {
  in: { label: "Masuk", bg: BRAND_LIGHT, color: BRAND_DARK },
  out: { label: "Keluar", bg: ERR_BG, color: ERR },
  sale: { label: "Penjualan", bg: COLORS.gray100, color: COLORS.gray600 },
  adjustment: { label: "Adjustment", bg: WARN_BG, color: WARN },
  transfer: { label: "Transfer", bg: COLORS.skyBg, color: COLORS.skyFg },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TabStok({
  stock,
  movements,
  allProducts,
  allStock,
  outlets,
  filter,
}: {
  stock: PageResponse<StockEntry> | null;
  movements: PageResponse<StockMovement> | null;
  allProducts: Product[];
  allStock: StockEntry[];
  outlets: Outlet[];
  filter: ProdukFilter;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Opsi outlet untuk dropdown filter — diturunkan dari daftar outlet backend.
  const outletOptions = [
    { value: "", label: "Semua Outlet" },
    ...outlets.map((o) => ({ value: o.id, label: o.name })),
  ];

  const [modal, setModal] = useState<"in" | "out" | "opname" | null>(null);
  const [search, setSearch] = useState(filter.q ?? "");

  const view = filter.view;
  const outletId = filter.outlet ?? "";

  const setParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(params.toString());
      next.set("tab", "stok");
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === "") next.delete(k);
        else next.set(k, v);
      }
      if (!("page" in updates)) next.delete("page");
      startTransition(() => {
        router.push(`${pathname}?${next}`);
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

  const setView = (v: StokView) => setParams({ view: v === "stok" ? undefined : v });

  const handleExportExcel = () => {
    const qs = new URLSearchParams();
    if (outletId) qs.set("outletId", outletId);
    if (filter.q) qs.set("search", filter.q);
    if (filter.status) qs.set("status", filter.status);
    const s = qs.toString();
    window.open(`/api/stock/export${s ? `?${s}` : ""}`, "_blank");
  };

  const handleSuccess = () => {
    setModal(null);
    router.refresh();
  };

  const stockRows = stock?.content ?? [];
  const movementRows = movements?.content ?? [];

  return (
    <div className="space-y-3">
      {/* Top bar: actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setModal("in")}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-white rounded-md"
          style={{ background: BRAND }}
        >
          <ArrowUpCircle size={13} /> Stok Masuk
        </button>
        <button
          type="button"
          onClick={() => setModal("out")}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-gray-200 rounded-md hover:bg-gray-50 text-gray-700"
        >
          <ArrowDownCircle size={13} /> Stok Keluar
        </button>
        <button
          type="button"
          onClick={() => setModal("opname")}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-gray-200 rounded-md hover:bg-gray-50 text-gray-700"
        >
          <ClipboardCheck size={13} /> Opname
        </button>
        <button
          type="button"
          onClick={handleExportExcel}
          disabled={view !== "stok"}
          title={
            view === "stok"
              ? "Download data stok (Excel)"
              : "Pindah ke tab 'Stok Saat Ini' untuk export"
          }
          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-gray-200 rounded-md hover:bg-gray-50 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FileSpreadsheet size={13} /> Export Excel
        </button>
      </div>

      {/* Filter bar: search + status + outlet */}
      {view === "stok" && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-55 max-w-md">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk / SKU..."
              className="w-full pl-8 pr-3 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
            />
          </div>
          <SearchableSelect
            className="min-w-36"
            value={filter.status ?? ""}
            onChange={(v) => setParams({ status: v || undefined })}
            options={STATUS_FILTER_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          />
          <SearchableSelect
            className="min-w-36"
            value={outletId}
            onChange={(v) => setParams({ outlet: v || undefined })}
            options={outletOptions}
          />
        </div>
      )}

      {/* Outlet filter for Riwayat view */}
      {view === "riwayat" && (
        <div className="flex items-center justify-end gap-2">
          <SearchableSelect
            className="min-w-36"
            value={outletId}
            onChange={(v) => setParams({ outlet: v || undefined })}
            options={outletOptions}
          />
        </div>
      )}

      {/* Inner view toggle */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {(["stok", "riwayat"] as StokView[]).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            className="px-3 py-1.5 text-[12px] font-medium rounded-md transition"
            style={
              view === v
                ? {
                    background: "white",
                    color: COLORS.gray900,
                    boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
                  }
                : { color: COLORS.gray500 }
            }
          >
            {v === "stok" ? "Stok Saat Ini" : "Riwayat"}
          </button>
        ))}
      </div>

      {isPending && (
        <div className="flex items-center gap-2 text-[12px] text-gray-400">
          <Loader2 size={13} className="animate-spin" /> Memuat...
        </div>
      )}

      {/* Stok Saat Ini */}
      {view === "stok" && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    SKU
                  </th>
                  <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Produk
                  </th>
                  <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Outlet
                  </th>
                  <th className="text-right px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Stok
                  </th>
                  <th className="text-right px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Min
                  </th>
                  <th className="text-center px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {stockRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[13px] text-gray-400">
                      Tidak ada data stok
                    </td>
                  </tr>
                ) : (
                  stockRows.map((s, i) => {
                    const meta = STATUS_META[s.status];
                    return (
                      <tr
                        key={`${s.productId}-${s.outletId}-${i}`}
                        className="border-b border-gray-50 hover:bg-gray-50"
                      >
                        <td className="px-4 py-2.5 text-gray-500 font-mono">{s.variantSku}</td>
                        <td className="px-4 py-2.5 font-medium text-gray-900">
                          {s.productName}
                          <span className="text-gray-400 font-normal"> · {s.variantName}</span>
                        </td>
                        <td className="px-4 py-2.5 text-gray-500">{s.outletName}</td>
                        <td className="px-4 py-2.5 text-right font-medium text-gray-900">
                          {s.stokSaat} {s.unit}
                        </td>
                        <td className="px-4 py-2.5 text-right text-gray-400">{s.stokMinimum}</td>
                        <td className="px-4 py-2.5 text-center">
                          <span
                            className="inline-flex text-[10px] font-medium px-2 py-0.5 rounded-full"
                            style={{ background: meta.bg, color: meta.color }}
                          >
                            {meta.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            {stock?.metadata && (
              <Pagination
                total={stock.metadata.totalElements}
                page={stock.metadata.page + 1}
                pageSize={stock.metadata.size}
                onChange={(p1) => setParams({ page: String(p1 - 1) })}
              />
            )}
          </div>
        </div>
      )}

      {/* Riwayat */}
      {view === "riwayat" && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <span className="text-[13px] font-medium text-gray-900">Riwayat Pergerakan Stok</span>
            <button
              type="button"
              onClick={() => router.refresh()}
              className="flex items-center gap-1 text-[11px] text-gray-500 hover:text-gray-700"
            >
              <RefreshCw size={11} /> Refresh
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Waktu
                  </th>
                  <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Produk
                  </th>
                  <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Tipe
                  </th>
                  <th className="text-right px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Qty
                  </th>
                  <th className="text-right px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Sesudah
                  </th>
                  <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Outlet
                  </th>
                  <th className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                    Catatan
                  </th>
                </tr>
              </thead>
              <tbody>
                {movementRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-[13px] text-gray-400">
                      Belum ada riwayat
                    </td>
                  </tr>
                ) : (
                  movementRows.map((mv) => {
                    const meta = MOVEMENT_META[mv.type];
                    return (
                      <tr key={mv.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">
                          {formatDate(mv.createdAt)}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="font-medium text-gray-900">
                            {mv.productName}
                            <span className="text-gray-400 font-normal"> · {mv.variantName}</span>
                          </div>
                          <div className="text-[10px] text-gray-400 font-mono">{mv.variantSku}</div>
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className="inline-flex text-[10px] font-medium px-2 py-0.5 rounded-full"
                            style={{ background: meta.bg, color: meta.color }}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-medium text-gray-900">
                          {mv.qty}
                        </td>
                        <td className="px-4 py-2.5 text-right text-gray-900">{mv.qtyAfter}</td>
                        <td className="px-4 py-2.5 text-gray-500">{mv.outletName}</td>
                        <td className="px-4 py-2.5 text-gray-400 max-w-40 truncate">
                          {mv.outReason && (
                            <span className="text-gray-600 font-medium">
                              [{STOCK_OUT_REASON_LABELS[mv.outReason]}]{" "}
                            </span>
                          )}
                          {mv.note}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            {movements?.metadata && (
              <Pagination
                total={movements.metadata.totalElements}
                page={movements.metadata.page + 1}
                pageSize={movements.metadata.size}
                onChange={(p1) => setParams({ page: String(p1 - 1) })}
              />
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      <StockInModal
        open={modal === "in"}
        products={allProducts}
        outlets={outlets}
        onClose={() => setModal(null)}
        onSuccess={handleSuccess}
      />
      <StockOutModal
        open={modal === "out"}
        products={allProducts}
        outlets={outlets}
        onClose={() => setModal(null)}
        onSuccess={handleSuccess}
      />
      <OpnameModal
        open={modal === "opname"}
        stock={allStock}
        outlets={outlets}
        onClose={() => setModal(null)}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
