"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { Pagination } from "@/shared/ui/pagination";

const PAGE_SIZE = 10;
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { COLORS, BRAND, BRAND_DARK } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";

export interface TopProductRow {
  rank: number;
  name: string;
  sku: string;
  category: string;
  qtySold: number;
  revenue: number;
  avgPrice: number;
}

interface Props {
  products: TopProductRow[];
}

function exportCsv(rows: TopProductRow[]) {
  const lines = rows.map((p) =>
    [p.rank, p.name, p.sku, p.category, p.qtySold, p.revenue, p.avgPrice].join(","),
  );
  const csv = ["Rank,Produk,SKU,Kategori,Qty Terjual,Omzet,Harga Rata-rata", ...lines].join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "laporan_produk.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function TabProduk({ products }: Props) {
  const [page, setPage] = useState(1);
  const totalOmzet = products.reduce((s, p) => s + p.revenue, 0);
  const totalQty = products.reduce((s, p) => s + p.qtySold, 0);
  const paged = products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-3">
          <div
            className="border rounded-xl px-4 py-2.5 bg-white text-center"
            style={{ borderColor: COLORS.gray200 }}
          >
            <p className="text-[11px] text-gray-400">Total Omzet Produk</p>
            <p className="text-[15px] font-semibold text-gray-900">{fmtRp(totalOmzet)}</p>
          </div>
          <div
            className="border rounded-xl px-4 py-2.5 bg-white text-center"
            style={{ borderColor: COLORS.gray200 }}
          >
            <p className="text-[11px] text-gray-400">Total Qty Terjual</p>
            <p className="text-[15px] font-semibold text-gray-900">
              {totalQty.toLocaleString("id-ID")}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => exportCsv(products)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-gray-200 rounded-md hover:bg-gray-50"
          style={{ color: COLORS.gray700 }}
        >
          <Download size={13} /> Export CSV
        </button>
      </div>

      {/* Chart — Omzet per produk */}
      <div className="border border-gray-200 rounded-xl p-5 bg-white">
        <p className="text-[13px] font-medium text-gray-800 mb-4">Omzet per Produk</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={products}
            layout="vertical"
            margin={{ top: 0, right: 20, bottom: 0, left: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gray100} horizontal={false} />
            <XAxis
              type="number"
              stroke={COLORS.gray400}
              fontSize={10}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `${(v / 1_000_000).toFixed(0)}jt`}
            />
            <YAxis
              type="category"
              dataKey="name"
              stroke={COLORS.gray400}
              fontSize={11}
              axisLine={false}
              tickLine={false}
              width={90}
            />
            <Tooltip
              contentStyle={{
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${COLORS.gray200}`,
              }}
              formatter={(v: unknown) => [fmtRp(Number(v)), "Omzet"]}
            />
            <Bar dataKey="revenue" fill={BRAND} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Chart — Qty terjual */}
      <div className="border border-gray-200 rounded-xl p-5 bg-white">
        <p className="text-[13px] font-medium text-gray-800 mb-4">Qty Terjual per Produk</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            data={products}
            layout="vertical"
            margin={{ top: 0, right: 20, bottom: 0, left: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gray100} horizontal={false} />
            <XAxis
              type="number"
              stroke={COLORS.gray400}
              fontSize={10}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              stroke={COLORS.gray400}
              fontSize={11}
              axisLine={false}
              tickLine={false}
              width={90}
            />
            <Tooltip
              contentStyle={{
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${COLORS.gray200}`,
              }}
              formatter={(v: unknown) => [Number(v), "Unit Terjual"]}
            />
            <Bar dataKey="qtySold" fill={BRAND_DARK} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-center px-3 py-3 text-gray-500 font-medium w-10">#</th>
              <th className="text-left px-4 py-3 text-gray-500 font-medium">Produk</th>
              <th className="text-left px-4 py-3 text-gray-500 font-medium hidden sm:table-cell">
                Kategori
              </th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium">Qty Terjual</th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium">Omzet</th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium hidden md:table-cell">
                % Omzet
              </th>
            </tr>
          </thead>
          <tbody>
            {paged.map((p) => {
              const pct = totalOmzet > 0 ? ((p.revenue / totalOmzet) * 100).toFixed(1) : "0";
              return (
                <tr key={p.rank} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-3 text-center">
                    <span
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold"
                      style={
                        p.rank === 1
                          ? { background: COLORS.amber100, color: COLORS.amber800 }
                          : { background: COLORS.gray100, color: COLORS.gray500 }
                      }
                    >
                      {p.rank}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">{p.name}</p>
                    <p className="text-[10px] text-gray-400 font-mono">{p.sku}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{p.category}</td>
                  <td className="px-4 py-3 text-right text-gray-700">
                    {p.qtySold.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {fmtRp(p.revenue)}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="flex items-center gap-2 justify-end">
                      <div className="w-16 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, background: BRAND }}
                        />
                      </div>
                      <span className="text-gray-500 text-[11px]">{pct}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <Pagination total={products.length} page={page} pageSize={PAGE_SIZE} onChange={setPage} />
      </div>
    </div>
  );
}
