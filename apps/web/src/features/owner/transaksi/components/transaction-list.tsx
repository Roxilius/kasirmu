"use client";

import { Check, ChevronRight, Download, Loader2, Receipt, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "@/shared/ui/pagination";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { COLORS, BRAND_LIGHT, ERR, ERR_BG, WARN_BG } from "@/shared/lib/theme";
import { approveCancelAction, rejectCancelAction } from "@/features/owner/transaksi/actions";
import type { TransaksiFilter, TransaksiScreenView } from "@/features/owner/transaksi/api/views";
import type { Transaction } from "@kasirmu/types";
import { TransactionDetail } from "./transaction-detail";

// ── Constants ────────────────────────────────────────────────

const PERIOD_OPTIONS = [
  { label: "Hari Ini", days: 0 },
  { label: "Kemarin", days: 1 },
  { label: "7 Hari", days: 7 },
  { label: "30 Hari", days: 30 },
] as const;

const METHOD_OPTIONS = [
  { value: "", label: "Semua Metode" },
  { value: "tunai", label: "Tunai" },
  { value: "qris", label: "QRIS" },
  { value: "transfer", label: "Transfer" },
] as const;

const STATUS_OPTIONS = [
  { value: "", label: "Semua Status" },
  { value: "completed", label: "Selesai" },
  { value: "cancel_requested", label: "Pembatalan Diminta" },
  { value: "cancelled", label: "Dibatalkan" },
] as const;

const STATUS_META = {
  completed: { label: "Selesai", bg: COLORS.brandLight, color: COLORS.brandDark },
  cancel_requested: { label: "Pembatalan Diminta", bg: COLORS.goldBg, color: COLORS.goldFg2 },
  cancelled: { label: "Dibatalkan", bg: COLORS.red100, color: COLORS.roseDark },
};

const METHOD_LABEL: Record<string, string> = {
  tunai: "Tunai",
  qris: "QRIS",
  transfer: "Transfer",
};

// ── Helpers ──────────────────────────────────────────────────

function rp(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Rentang tanggal (YYYY-MM-DD, UTC) untuk preset periode. */
function presetRange(days: number): { from: string; to: string } {
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  const today = new Date();
  if (days === 0) return { from: fmt(today), to: fmt(today) };
  if (days === 1) {
    const y = new Date(today);
    y.setUTCDate(y.getUTCDate() - 1);
    return { from: fmt(y), to: fmt(y) };
  }
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return { from: fmt(start), to: fmt(today) };
}

function exportCsv(rows: Transaction[]) {
  const headers = [
    "Kode",
    "Waktu",
    "Outlet",
    "Kasir",
    "Metode",
    "Subtotal",
    "Diskon",
    "Pajak",
    "Total",
    "Status",
  ];
  const lines = rows.map((t) =>
    [
      t.code,
      fmtTime(t.createdAt),
      t.outletName,
      t.kasirName,
      METHOD_LABEL[t.method] ?? t.method,
      t.subtotal,
      t.discount,
      t.tax,
      t.total,
      STATUS_META[t.status]?.label ?? t.status,
    ].join(","),
  );
  const csv = [headers.join(","), ...lines].join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `transaksi_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Main component ────────────────────────────────────────────

export function TransactionList({
  initialData,
  filter,
}: {
  initialData: TransaksiScreenView;
  filter: TransaksiFilter;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const { page: pageData, stats, outlets, kasirs } = initialData;
  const transactions = pageData.content;
  const meta = pageData.metadata;

  const [search, setSearch] = useState(filter.q ?? "");
  const [detail, setDetail] = useState<Transaction | null>(null);

  /** Tulis filter ke URL → Server Component re-fetch (BE hit). Reset page kecuali diatur. */
  const setParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === "") next.delete(k);
        else next.set(k, v);
      }
      if (!("page" in updates)) next.delete("page");
      startTransition(() => {
        router.push(`${pathname}?${next.toString()}`);
      });
    },
    [params, pathname, router],
  );

  // Debounced search → URL
  useEffect(() => {
    const handle = setTimeout(() => {
      if ((filter.q ?? "") !== search) setParams({ q: search || undefined });
    }, 350);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const currentFrom = filter.from ?? "";
  const currentTo = filter.to ?? "";
  const activePeriodIdx = PERIOD_OPTIONS.findIndex((p) => {
    const r = presetRange(p.days);
    return r.from === currentFrom && r.to === currentTo;
  });
  const customRangeActive = Boolean((currentFrom || currentTo) && activePeriodIdx === -1);

  const handleApprove = async (id: string) => {
    await approveCancelAction(id);
    router.refresh();
  };
  const handleReject = async (id: string) => {
    await rejectCancelAction(id);
    router.refresh();
  };

  const sel =
    "px-3 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none bg-white text-gray-700";

  return (
    <div>
      {/* Cancel alert banner */}
      {stats.pendingCancels > 0 && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-lg mb-4 border"
          style={{ background: WARN_BG, borderColor: COLORS.goldSoft }}
        >
          <Receipt size={15} style={{ color: COLORS.goldMid }} className="shrink-0" />
          <p className="text-[13px] flex-1" style={{ color: COLORS.goldFg2 }}>
            Ada <strong>{stats.pendingCancels}</strong> permintaan pembatalan yang menunggu
            persetujuan Anda.
          </p>
        </div>
      )}

      {/* Summary bar */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: "Transaksi", value: String(stats.count) },
          { label: "Total Omzet", value: rp(stats.totalOmzet) },
          { label: "Pembatalan Diminta", value: String(stats.pendingCancels) },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="border rounded-xl p-3 bg-white"
            style={{ borderColor: COLORS.gray200 }}
          >
            <p className="text-[11px] text-gray-400">{label}</p>
            <p className="text-[15px] font-medium text-gray-900 mt-0.5">{value}</p>
          </div>
        ))}
      </div>

      {/* Filter bar: period & date range */}
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <div className="flex gap-1">
          {PERIOD_OPTIONS.map((p, i) => {
            const active = i === activePeriodIdx;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  const r = presetRange(p.days);
                  setParams({ from: r.from, to: r.to });
                }}
                className="px-3 py-1.5 text-[12px] font-medium rounded-md transition"
                style={
                  active
                    ? { background: BRAND_LIGHT, color: COLORS.brandDark }
                    : { background: COLORS.gray100, color: COLORS.gray500 }
                }
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 ml-1">
          <span className="text-[11px] text-gray-500">Dari</span>
          <input
            type="date"
            value={currentFrom}
            max={currentTo || undefined}
            onChange={(e) => setParams({ from: e.target.value || undefined })}
            className={sel}
          />
          <span className="text-[11px] text-gray-500">Sampai</span>
          <input
            type="date"
            value={currentTo}
            min={currentFrom || undefined}
            onChange={(e) => setParams({ to: e.target.value || undefined })}
            className={sel}
          />
          {(customRangeActive || currentFrom || currentTo) && (
            <button
              type="button"
              onClick={() => setParams({ from: undefined, to: undefined })}
              title="Hapus filter tanggal"
              className="flex items-center gap-1 px-2 py-1.5 text-[11px] text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md"
            >
              <RotateCcw size={11} /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Filter bar: other filters & search */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <SearchableSelect
          className="min-w-32"
          value={filter.outletId ?? ""}
          onChange={(v) => setParams({ outletId: v || undefined })}
          options={[
            { value: "", label: "Semua Outlet" },
            ...outlets.map((o) => ({ value: o.id, label: o.name })),
          ]}
        />

        <SearchableSelect
          className="min-w-32"
          value={filter.kasirId ?? ""}
          onChange={(v) => setParams({ kasirId: v || undefined })}
          options={[
            { value: "", label: "Semua Kasir" },
            ...kasirs.map((k) => ({ value: k.id, label: k.name })),
          ]}
        />

        <SearchableSelect
          className="min-w-32"
          value={filter.method ?? ""}
          onChange={(v) => setParams({ method: v || undefined })}
          options={[...METHOD_OPTIONS]}
        />

        <SearchableSelect
          className="min-w-32"
          value={filter.status ?? ""}
          onChange={(v) => setParams({ status: v || undefined })}
          options={[...STATUS_OPTIONS]}
        />

        <input
          className={`${sel} flex-1 min-w-40`}
          placeholder="Cari kode / kasir / outlet..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          type="button"
          onClick={() => exportCsv(transactions)}
          disabled={transactions.length === 0}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ color: COLORS.gray700 }}
        >
          <Download size={13} /> Export CSV
        </button>
      </div>

      {/* Table */}
      {isPending ? (
        <div className="flex items-center justify-center py-16 gap-2 text-gray-400">
          <Loader2 size={16} className="animate-spin" />
          <span className="text-[13px]">Memuat transaksi...</span>
        </div>
      ) : transactions.length === 0 ? (
        <div className="border-2 border-dashed border-gray-200 rounded-xl py-16 text-center">
          <Receipt size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-[14px] font-medium text-gray-600">Tidak ada transaksi</p>
          <p className="text-[12px] text-gray-400 mt-1">Coba ubah filter atau periode</p>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Kode</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Waktu</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium hidden md:table-cell">
                  Outlet
                </th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium hidden sm:table-cell">
                  Kasir
                </th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium hidden lg:table-cell">
                  Metode
                </th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">Total</th>
                <th className="text-center px-4 py-3 text-gray-500 font-medium">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {transactions.map((trx) => {
                const meta_ = STATUS_META[trx.status];
                const isCancelReq = trx.status === "cancel_requested";
                return (
                  <tr
                    key={trx.id}
                    className="border-t border-gray-100 hover:bg-gray-50 transition cursor-pointer"
                    style={isCancelReq ? { background: COLORS.amber50 } : undefined}
                    onClick={() => setDetail(trx)}
                  >
                    <td className="px-4 py-3 font-mono text-gray-600 text-[11px]">{trx.code}</td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {fmtTime(trx.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-gray-700 hidden md:table-cell max-w-40">
                      <span className="truncate block">{trx.outletName}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-700 hidden sm:table-cell">
                      {trx.kasirName}
                    </td>
                    <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">
                      {METHOD_LABEL[trx.method] ?? trx.method}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">
                      {rp(trx.total)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap"
                        style={{ background: meta_.bg, color: meta_.color }}
                      >
                        {meta_.label}
                      </span>
                    </td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      {isCancelReq ? (
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            type="button"
                            title="Setujui pembatalan"
                            onClick={() => handleApprove(trx.id)}
                            className="flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border"
                            style={{ background: ERR_BG, borderColor: COLORS.red300, color: ERR }}
                          >
                            <Check size={10} /> Setuju
                          </button>
                          <button
                            type="button"
                            title="Tolak pembatalan"
                            onClick={() => handleReject(trx.id)}
                            className="flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-gray-200 hover:bg-gray-50"
                            style={{ color: COLORS.gray700 }}
                          >
                            <X size={10} /> Tolak
                          </button>
                        </div>
                      ) : (
                        <ChevronRight size={14} className="text-gray-300 ml-auto" />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Pagination
            total={meta.totalElements}
            page={meta.page + 1}
            pageSize={meta.size}
            onChange={(p1) => setParams({ page: String(p1 - 1) })}
          />
        </div>
      )}

      {detail && <TransactionDetail trx={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}
