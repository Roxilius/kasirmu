"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COLORS, BRAND, BRAND_DARK, BRAND_LIGHT } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";

type OmzetHarian = { day: string; date: string; omzet: number; txn: number };
type OmzetMingguan = { week: string; omzet: number; txn: number };
type OmzetBulanan = { month: string; omzet: number; txn: number };

type Period = "daily" | "weekly" | "monthly";

interface Props {
  harian: OmzetHarian[];
  mingguan: OmzetMingguan[];
  bulanan: OmzetBulanan[];
}

const PERIOD_OPTS: { id: Period; label: string }[] = [
  { id: "daily", label: "Harian (30 hari)" },
  { id: "weekly", label: "Mingguan" },
  { id: "monthly", label: "Bulanan" },
];

function exportCsv(rows: { omzet: number; txn: number }[], key: string, period: Period) {
  const lines = rows.map((r) =>
    [`${(r as Record<string, unknown>)[key]}`, r.omzet, r.txn].join(","),
  );
  const csv = ["Periode,Omzet,Transaksi", ...lines].join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `laporan_omzet_${period}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function TabOmzet({ harian, mingguan, bulanan }: Props) {
  const [period, setPeriod] = useState<Period>("daily");

  const data: { omzet: number; txn: number; [k: string]: unknown }[] =
    period === "daily" ? harian : period === "weekly" ? mingguan : bulanan;

  const xKey = period === "daily" ? "day" : period === "weekly" ? "week" : "month";

  const total = data.reduce((s, d) => s + d.omzet, 0);
  const totalTx = data.reduce((s, d) => s + d.txn, 0);
  const avg = totalTx > 0 ? Math.round(total / totalTx) : 0;

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-1">
          {PERIOD_OPTS.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setPeriod(o.id)}
              className="px-3 py-1.5 text-[12px] font-medium rounded-md transition"
              style={
                period === o.id
                  ? { background: BRAND_LIGHT, color: BRAND_DARK }
                  : { background: COLORS.gray100, color: COLORS.gray500 }
              }
            >
              {o.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => exportCsv(data, xKey, period)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-gray-200 rounded-md hover:bg-gray-50"
          style={{ color: COLORS.gray700 }}
        >
          <Download size={13} /> Export CSV
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Omzet", value: fmtRp(total) },
          { label: "Total Transaksi", value: String(totalTx) },
          { label: "Rata-rata / Transaksi", value: fmtRp(avg) },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="border rounded-xl p-3 bg-white"
            style={{ borderColor: COLORS.gray200 }}
          >
            <p className="text-[11px] text-gray-400">{label}</p>
            <p className="text-[15px] font-semibold text-gray-900 mt-0.5">{value}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="border border-gray-200 rounded-xl p-5 bg-white">
        <p className="text-[13px] font-medium text-gray-800 mb-4">Grafik Omzet</p>
        <ResponsiveContainer width="100%" height={260}>
          {period === "daily" ? (
            <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="omzetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={BRAND} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={BRAND} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gray100} vertical={false} />
              <XAxis
                dataKey={xKey}
                stroke={COLORS.gray400}
                fontSize={10}
                axisLine={false}
                tickLine={false}
                interval={4}
              />
              <YAxis
                stroke={COLORS.gray400}
                fontSize={10}
                axisLine={false}
                tickLine={false}
                width={44}
                tickFormatter={(v: number) => `${(v / 1_000_000).toFixed(1)}jt`}
              />
              <Tooltip
                contentStyle={{
                  fontSize: 11,
                  borderRadius: 6,
                  border: `1px solid ${COLORS.gray200}`,
                }}
                formatter={(v: unknown) => [fmtRp(Number(v)), "Omzet"]}
              />
              <Area
                dataKey="omzet"
                stroke={BRAND}
                strokeWidth={2}
                fill="url(#omzetGrad)"
                dot={false}
              />
            </AreaChart>
          ) : (
            <BarChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gray100} vertical={false} />
              <XAxis
                dataKey={xKey}
                stroke={COLORS.gray400}
                fontSize={10}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                stroke={COLORS.gray400}
                fontSize={10}
                axisLine={false}
                tickLine={false}
                width={44}
                tickFormatter={(v: number) => `${(v / 1_000_000).toFixed(0)}jt`}
              />
              <Tooltip
                contentStyle={{
                  fontSize: 11,
                  borderRadius: 6,
                  border: `1px solid ${COLORS.gray200}`,
                }}
                formatter={(v: unknown) => [fmtRp(Number(v)), "Omzet"]}
              />
              <Bar
                dataKey="omzet"
                fill={period === "weekly" ? BRAND : BRAND_DARK}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-4 py-3 text-gray-500 font-medium">Periode</th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium">Omzet</th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium">Transaksi</th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium">Rata-rata</th>
            </tr>
          </thead>
          <tbody>
            {[...data]
              .reverse()
              .slice(0, 10)
              .map((row, i) => {
                const label = String(row[xKey]);
                const ravg = row.txn > 0 ? Math.round(row.omzet / row.txn) : 0;
                return (
                  <tr key={i} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-2.5 text-gray-700">{label}</td>
                    <td className="px-4 py-2.5 text-right font-medium text-gray-900">
                      {fmtRp(row.omzet)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-gray-600">{row.txn}</td>
                    <td className="px-4 py-2.5 text-right text-gray-500">{fmtRp(ravg)}</td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
