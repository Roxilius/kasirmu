"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { Pagination } from "@/shared/ui/pagination";

const PAGE_SIZE = 10;
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { COLORS, BRAND, BRAND_DARK } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";

export interface KasirPerformanceRow {
  kasirId: string;
  name: string;
  avatar: string;
  avatarBg: string;
  outlet: string;
  txnCount: number;
  omzet: number;
  avgPerTxn: number;
  shiftCount: number;
  cancelCount: number;
}

interface Props {
  kasirs: KasirPerformanceRow[];
}

function exportCsv(rows: KasirPerformanceRow[]) {
  const lines = rows.map((k) =>
    [k.name, k.outlet, k.txnCount, k.omzet, k.avgPerTxn, k.shiftCount, k.cancelCount].join(","),
  );
  const csv = ["Kasir,Outlet,Transaksi,Omzet,Rata-rata/Txn,Shift,Batal", ...lines].join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "laporan_kinerja_kasir.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function TabKasir({ kasirs }: Props) {
  const [page, setPage] = useState(1);
  const totalTxn = kasirs.reduce((s, k) => s + k.txnCount, 0);
  const totalOmzet = kasirs.reduce((s, k) => s + k.omzet, 0);
  const maxOmzet = Math.max(...kasirs.map((k) => k.omzet), 1);
  const paged = kasirs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <div
            className="border rounded-xl px-4 py-2.5 bg-white"
            style={{ borderColor: COLORS.gray200 }}
          >
            <p className="text-[11px] text-gray-400">Total Transaksi</p>
            <p className="text-[15px] font-semibold text-gray-900">
              {totalTxn.toLocaleString("id-ID")}
            </p>
          </div>
          <div
            className="border rounded-xl px-4 py-2.5 bg-white"
            style={{ borderColor: COLORS.gray200 }}
          >
            <p className="text-[11px] text-gray-400">Total Omzet</p>
            <p className="text-[15px] font-semibold text-gray-900">{fmtRp(totalOmzet)}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => exportCsv(kasirs)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-gray-200 rounded-md hover:bg-gray-50"
          style={{ color: COLORS.gray700 }}
        >
          <Download size={13} /> Export CSV
        </button>
      </div>

      {/* Chart — Omzet per kasir */}
      <div className="border border-gray-200 rounded-xl p-5 bg-white">
        <p className="text-[13px] font-medium text-gray-800 mb-4">Omzet per Kasir</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={kasirs} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gray100} vertical={false} />
            <XAxis
              dataKey="name"
              stroke={COLORS.gray400}
              fontSize={11}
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
            <Bar dataKey="omzet" fill={BRAND} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Chart — Transaksi per kasir */}
      <div className="border border-gray-200 rounded-xl p-5 bg-white">
        <p className="text-[13px] font-medium text-gray-800 mb-4">Jumlah Transaksi per Kasir</p>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={kasirs} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gray100} vertical={false} />
            <XAxis
              dataKey="name"
              stroke={COLORS.gray400}
              fontSize={11}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              stroke={COLORS.gray400}
              fontSize={10}
              axisLine={false}
              tickLine={false}
              width={32}
            />
            <Tooltip
              contentStyle={{
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${COLORS.gray200}`,
              }}
              formatter={(v: unknown) => [Number(v), "Transaksi"]}
            />
            <Bar dataKey="txnCount" fill={BRAND_DARK} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Leaderboard table */}
      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-4 py-3 text-gray-500 font-medium">Kasir</th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium">Transaksi</th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium">Omzet</th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium hidden md:table-cell">
                Rata-rata / Txn
              </th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium hidden sm:table-cell">
                Shift
              </th>
              <th className="text-right px-4 py-3 text-gray-500 font-medium hidden sm:table-cell">
                Batal
              </th>
              <th className="px-4 py-3 hidden lg:table-cell" />
            </tr>
          </thead>
          <tbody>
            {paged.map((k) => {
              const pct = (k.omzet / maxOmzet) * 100;
              return (
                <tr key={k.kasirId} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0"
                        style={{ background: k.avatarBg, color: COLORS.gray700 }}
                      >
                        {k.avatar}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{k.name}</p>
                        <p className="text-[10px] text-gray-400">{k.outlet}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-700">{k.txnCount}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {fmtRp(k.omzet)}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-500 hidden md:table-cell">
                    {fmtRp(k.avgPerTxn)}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-500 hidden sm:table-cell">
                    {k.shiftCount}
                  </td>
                  <td className="px-4 py-3 text-right hidden sm:table-cell">
                    <span style={{ color: k.cancelCount > 2 ? COLORS.red500 : COLORS.gray500 }}>
                      {k.cancelCount}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex items-center gap-2 w-24 justify-end">
                      <div className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, background: BRAND }}
                        />
                      </div>
                      <span className="text-[10px] text-gray-400 shrink-0">{pct.toFixed(0)}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <Pagination total={kasirs.length} page={page} pageSize={PAGE_SIZE} onChange={setPage} />
      </div>

      <p className="text-[11px] text-gray-400">Data menampilkan seluruh riwayat transaksi kasir.</p>
    </div>
  );
}
