"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { COLORS, BRAND, BRAND_DARK, BRAND_LIGHT, ERR, ERR_BG } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import type { OwnerSalesTrend } from "@/features/owner/dashboard/types";

type Period = "7d" | "30d" | "today";

const PERIOD_OPTS: { id: Period; label: string }[] = [
  { id: "7d", label: "7 Hari" },
  { id: "30d", label: "30 Hari" },
  { id: "today", label: "Hari Ini" },
];

export function SalesTrend({ data }: { data: OwnerSalesTrend }) {
  const [period, setPeriod] = useState<Period>("7d");

  const totalOmzet = data.daily.reduce((s, d) => s + d.omzet, 0);
  const totalTxn = data.daily.reduce((s, d) => s + d.txn, 0);

  return (
    <div>
      {/* Bar Chart */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-3">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="text-[14px] font-medium text-gray-900">Tren Omzet Harian</div>
            <div className="text-[11px] text-gray-500">
              Total: {fmtRp(totalOmzet)} · {totalTxn} transaksi
            </div>
          </div>
          <SearchableSelect
            className="min-w-28"
            value={period}
            onChange={(v) => setPeriod(v as Period)}
            options={PERIOD_OPTS.map((o) => ({ value: o.id, label: o.label }))}
          />
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data.daily} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gray100} vertical={false} />
            <XAxis
              dataKey="day"
              stroke={COLORS.gray400}
              fontSize={11}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              stroke={COLORS.gray400}
              fontSize={11}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `${(v / 1_000_000).toFixed(1)}jt`}
              width={38}
            />
            <Tooltip
              contentStyle={{
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${COLORS.gray200}`,
              }}
              formatter={(v, name) => [
                name === "omzet" ? fmtRp(Number(v)) : v,
                name === "omzet" ? "Omzet" : "Transaksi",
              ]}
            />
            <Bar dataKey="omzet" fill={BRAND} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top Products Table */}
      <div className="bg-white border border-gray-200 rounded-lg p-5">
        <div className="text-[14px] font-medium text-gray-900 mb-1">Performa Produk</div>
        <div className="text-[11px] text-gray-500 mb-3">
          Peringkat berdasarkan revenue periode ini
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-2 text-[10px] uppercase tracking-wider text-gray-400 font-medium w-8">
                  #
                </th>
                <th className="text-left py-2 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                  Produk
                </th>
                <th className="text-right py-2 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                  Qty
                </th>
                <th className="text-right py-2 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                  Revenue
                </th>
                <th className="text-right py-2 text-[10px] uppercase tracking-wider text-gray-400 font-medium">
                  Vs Kemarin
                </th>
              </tr>
            </thead>
            <tbody>
              {data.topProducts.map((p) => (
                <tr key={p.rank} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-2.5">
                    <span
                      className="w-5 h-5 rounded text-[10px] font-medium flex items-center justify-center"
                      style={{
                        background: p.rank === 1 ? BRAND_LIGHT : COLORS.gray100,
                        color: p.rank === 1 ? BRAND_DARK : COLORS.gray500,
                      }}
                    >
                      {p.rank}
                    </span>
                  </td>
                  <td className="py-2.5 font-medium text-gray-800">{p.name}</td>
                  <td className="py-2.5 text-right text-gray-600">{p.qty}</td>
                  <td className="py-2.5 text-right font-medium text-gray-900">
                    {fmtRp(p.revenue)}
                  </td>
                  <td className="py-2.5 text-right">
                    <span
                      className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded"
                      style={{
                        background: p.change >= 0 ? BRAND_LIGHT : ERR_BG,
                        color: p.change >= 0 ? BRAND_DARK : ERR,
                      }}
                    >
                      {p.change >= 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                      {p.change >= 0 ? `+${p.change}%` : `${p.change}%`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
