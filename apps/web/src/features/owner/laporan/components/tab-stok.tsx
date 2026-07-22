"use client";

import { AlertTriangle, Download } from "lucide-react";
import { useMemo, useState } from "react";
import { Pagination } from "@/shared/ui/pagination";
import { SearchableSelect } from "@/shared/ui/searchable-select";

const PAGE_SIZE = 10;
import { COLORS, ERR, ERR_BG, WARN_BG } from "@/shared/lib/theme";
import type { StockEntry } from "@kasirmu/types";

interface Props {
  stock: StockEntry[];
}

type StokStatus = "ok" | "low" | "empty";

const STATUS_META: Record<StokStatus, { label: string; bg: string; color: string }> = {
  ok: { label: "Aman", bg: COLORS.brandLight, color: COLORS.brandDark },
  low: { label: "Menipis", bg: WARN_BG, color: COLORS.goldFg2 },
  empty: { label: "Habis", bg: ERR_BG, color: ERR },
};

function exportCsv(rows: StockEntry[]) {
  const lines = rows.map((r) =>
    [
      r.outletName,
      r.productName,
      r.variantName,
      r.variantSku,
      r.unit,
      r.stokSaat,
      r.stokMinimum,
      r.status,
    ].join(","),
  );
  const csv = ["Outlet,Produk,Varian,SKU,Satuan,Stok Saat Ini,Stok Minimum,Status", ...lines].join(
    "\n",
  );
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "laporan_stok.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function TabStok({ stock }: Props) {
  const [filterOutlet, setFilterOutlet] = useState("");
  const [filterStatus, setFilterStatus] = useState<"" | StokStatus>("");
  const [page, setPage] = useState(1);

  const outlets = [...new Map(stock.map((r) => [r.outletId, r.outletName])).entries()].map(
    ([id, name]) => ({ id, name }),
  );

  const filtered = stock.filter((r) => {
    if (filterOutlet && r.outletId !== filterOutlet) return false;
    if (filterStatus && r.status !== filterStatus) return false;
    return true;
  });

  const paged = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );

  const lowCount = stock.filter((r) => r.status === "low").length;
  const emptyCount = stock.filter((r) => r.status === "empty").length;

  return (
    <div className="space-y-4">
      {/* Alert */}
      {(lowCount > 0 || emptyCount > 0) && (
        <div
          className="flex items-start gap-3 px-4 py-3 rounded-lg border"
          style={{ background: ERR_BG, borderColor: COLORS.red300 }}
        >
          <AlertTriangle size={15} style={{ color: ERR }} className="shrink-0 mt-0.5" />
          <p className="text-[13px]" style={{ color: COLORS.roseDark }}>
            {emptyCount > 0 && (
              <>
                <strong>{emptyCount} produk habis</strong> dan{" "}
              </>
            )}
            {lowCount > 0 && (
              <>
                <strong>{lowCount} produk menipis</strong>{" "}
              </>
            )}
            di bawah stok minimum. Segera lakukan pengisian stok.
          </p>
        </div>
      )}

      {/* KPI */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total SKU Dipantau", value: String(stock.length) },
          { label: "Stok Menipis", value: String(lowCount), warn: lowCount > 0 },
          { label: "Stok Habis", value: String(emptyCount), danger: emptyCount > 0 },
        ].map(({ label, value, warn, danger }) => (
          <div
            key={label}
            className="border rounded-xl p-3 bg-white"
            style={{
              borderColor: danger ? COLORS.red300 : warn ? COLORS.goldSoft : COLORS.gray200,
            }}
          >
            <p className="text-[11px] text-gray-400">{label}</p>
            <p
              className="text-[15px] font-semibold mt-0.5"
              style={{ color: danger ? ERR : warn ? COLORS.goldFg3 : COLORS.gray900 }}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <SearchableSelect
          className="min-w-36"
          value={filterOutlet}
          onChange={(v) => {
            setFilterOutlet(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "Semua Outlet" },
            ...outlets.map((o) => ({ value: o.id, label: o.name })),
          ]}
        />
        <SearchableSelect
          className="min-w-36"
          value={filterStatus}
          onChange={(v) => {
            setFilterStatus(v as "" | StokStatus);
            setPage(1);
          }}
          options={[
            { value: "", label: "Semua Status" },
            { value: "ok", label: "Aman" },
            { value: "low", label: "Menipis" },
            { value: "empty", label: "Habis" },
          ]}
        />
        <button
          type="button"
          onClick={() => exportCsv(filtered)}
          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-gray-200 rounded-md hover:bg-gray-50"
          style={{ color: COLORS.gray700 }}
        >
          <Download size={13} /> Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-4 py-3 text-gray-500 font-medium">Produk</th>
              <th className="text-left px-4 py-3 text-gray-500 font-medium hidden sm:table-cell">
                Outlet
              </th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium">Stok Saat Ini</th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium hidden md:table-cell">
                Stok Min.
              </th>
              <th className="text-center px-4 py-3 text-gray-500 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((r, i) => {
              const meta = STATUS_META[r.status as StokStatus];
              return (
                <tr
                  key={i}
                  className="border-t border-gray-100"
                  style={
                    r.status === "empty"
                      ? { background: COLORS.roseBg }
                      : r.status === "low"
                        ? { background: COLORS.amber50 }
                        : undefined
                  }
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">
                      {r.productName}
                      <span className="text-gray-400 font-normal"> · {r.variantName}</span>
                    </p>
                    <p className="text-[10px] text-gray-400 font-mono">{r.variantSku}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500 hidden sm:table-cell text-[11px]">
                    {r.outletName}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {r.stokSaat} <span className="text-gray-400 font-normal">{r.unit}</span>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-400 hidden md:table-cell">
                    {r.stokMinimum} {r.unit}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-full"
                      style={{ background: meta.bg, color: meta.color }}
                    >
                      {meta.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <Pagination total={filtered.length} page={page} pageSize={PAGE_SIZE} onChange={setPage} />
      </div>
    </div>
  );
}
