"use client";

import { Download, TrendingDown, TrendingUp } from "lucide-react";
import { COLORS } from "@/shared/lib/theme";
import { EXPENSE_CATEGORY_LABELS } from "@kasirmu/constants";
import { fmtRp } from "@/shared/lib/format";
import type { PLReport } from "@/features/owner/keuangan/types";

interface Props {
  data: PLReport;
}

function exportCsv(pl: PLReport) {
  const rows = [
    ["Laporan Laba Rugi", pl.period],
    [],
    ["PENDAPATAN"],
    ["Omzet Penjualan", pl.omzetPenjualan],
    ["Pendapatan Lain", pl.totalPendapatanLain],
    ["Total Pendapatan", pl.totalPendapatan],
    [],
    ["HARGA POKOK PENJUALAN"],
    ["HPP (aktual hargaBeli × qty)", pl.hpp],
    ["Laba Kotor", pl.labaKotor],
    [],
    ["BEBAN OPERASIONAL"],
    ...pl.expensesByCategory.map((ec) => [EXPENSE_CATEGORY_LABELS[ec.category], ec.total]),
    ["Total Beban", pl.totalBeban],
    [],
    ["LABA / (RUGI) BERSIH", pl.labaBersih],
    ["Margin", `${pl.marginPersen}%`],
  ];
  const csv = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `laba_rugi_${pl.period.replace(" ", "_")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

interface RowProps {
  label: string;
  amount?: number;
  isNeg?: boolean;
  isBold?: boolean;
  isTotal?: boolean;
  indent?: boolean;
  note?: string;
}

function PLRow({ label, amount, isNeg, isBold, isTotal, indent, note }: RowProps) {
  const textColor = amount === undefined ? COLORS.gray500 : isNeg ? COLORS.red500 : COLORS.gray900;

  return (
    <tr className={isTotal ? "border-t-2 border-gray-300" : "border-t border-gray-100"}>
      <td className={`py-2 ${indent ? "pl-8" : "pl-4"} pr-4`}>
        <span
          className={`text-[13px] ${isBold || isTotal ? "font-semibold" : "font-normal"} text-gray-700`}
        >
          {label}
        </span>
        {note && <span className="ml-2 text-[10px] text-gray-400">{note}</span>}
      </td>
      <td className="py-2 pr-4 text-right">
        {amount !== undefined && (
          <span
            className={`text-[13px] ${isBold || isTotal ? "font-bold" : "font-normal"}`}
            style={{ color: textColor }}
          >
            {isNeg ? `(${fmtRp(amount)})` : fmtRp(amount)}
          </span>
        )}
      </td>
    </tr>
  );
}

function SectionHeader({ label }: { label: string }) {
  return (
    <tr className="bg-gray-50">
      <td colSpan={2} className="px-4 py-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
          {label}
        </span>
      </td>
    </tr>
  );
}

export function TabPL({ data: pl }: Props) {
  const isProfit = pl.labaBersih >= 0;
  const marginColor =
    pl.marginPersen >= 20
      ? COLORS.green600
      : pl.marginPersen >= 10
        ? COLORS.amber500
        : COLORS.red500;

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Period header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[16px] font-semibold text-gray-900">Laporan Laba Rugi</h2>
          <p className="text-[13px] text-gray-500 mt-0.5">Periode: {pl.period}</p>
          <p className="text-[11px] text-gray-400 mt-0.5">
            {pl.startDate} s.d. {pl.endDate}
          </p>
        </div>
        <button
          type="button"
          onClick={() => exportCsv(pl)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-gray-200 rounded-md hover:bg-gray-50 text-gray-600"
        >
          <Download size={13} /> Export CSV
        </button>
      </div>

      {/* Result banner */}
      <div
        className="flex items-center gap-3 px-4 py-3.5 rounded-xl border"
        style={{
          background: isProfit ? COLORS.green100 : COLORS.red100,
          borderColor: isProfit ? COLORS.green300 : COLORS.red300,
        }}
      >
        {isProfit ? (
          <TrendingUp size={18} style={{ color: COLORS.green600 }} />
        ) : (
          <TrendingDown size={18} style={{ color: COLORS.red600 }} />
        )}
        <div className="flex-1">
          <p
            className="text-[13px] font-semibold"
            style={{ color: isProfit ? COLORS.green800 : COLORS.red800 }}
          >
            {isProfit ? "Laba Bersih" : "Rugi Bersih"}: {fmtRp(Math.abs(pl.labaBersih))}
          </p>
          <p
            className="text-[11px] mt-0.5"
            style={{ color: isProfit ? COLORS.green700 : COLORS.red700 }}
          >
            Margin {pl.marginPersen}% dari total pendapatan
          </p>
        </div>
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-[13px] font-bold text-white"
          style={{ background: marginColor }}
        >
          {pl.marginPersen}%
        </div>
      </div>

      {/* P&L Statement */}
      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="text-left px-4 py-3 text-[12px] font-semibold text-gray-700">
                Keterangan
              </th>
              <th className="text-right px-4 py-3 text-[12px] font-semibold text-gray-700">
                Jumlah
              </th>
            </tr>
          </thead>
          <tbody>
            {/* Revenue */}
            <SectionHeader label="Pendapatan" />
            <PLRow label="Omzet Penjualan" amount={pl.omzetPenjualan} indent />
            <PLRow label="Pendapatan Lain" amount={pl.totalPendapatanLain} indent />
            <PLRow label="Total Pendapatan" amount={pl.totalPendapatan} isBold isTotal />

            {/* COGS */}
            <SectionHeader label="Harga Pokok Penjualan" />
            <PLRow label="HPP" amount={pl.hpp} isNeg indent note="(hargaBeli × qty per item)" />
            <PLRow label="Laba Kotor" amount={pl.labaKotor} isBold isTotal />

            {/* Expenses */}
            <SectionHeader label="Beban Operasional" />
            {pl.expensesByCategory.map((ec) => (
              <PLRow
                key={ec.category}
                label={EXPENSE_CATEGORY_LABELS[ec.category]}
                amount={ec.total}
                isNeg
                indent
              />
            ))}
            {pl.expensesByCategory.length === 0 && (
              <tr>
                <td colSpan={2} className="px-4 py-2 text-[12px] text-gray-400 italic">
                  Tidak ada beban operasional tercatat
                </td>
              </tr>
            )}
            <PLRow label="Total Beban" amount={pl.totalBeban} isNeg isBold isTotal />

            {/* Net */}
            <tr className="bg-gray-50 border-t-2 border-gray-300">
              <td className="px-4 py-3">
                <span className="text-[14px] font-bold text-gray-900">
                  {isProfit ? "LABA BERSIH" : "RUGI BERSIH"}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                <span
                  className="text-[14px] font-bold"
                  style={{ color: isProfit ? COLORS.green600 : COLORS.red500 }}
                >
                  {fmtRp(Math.abs(pl.labaBersih))}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-gray-400">
        * HPP dihitung dari hargaBeli × qty per item di setiap transaksi yang telah selesai.
      </p>
    </div>
  );
}
