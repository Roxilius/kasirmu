"use client";

import {
  CheckCircle2,
  Clock,
  Loader2,
  MoreVertical,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { PaketBadge } from "@/features/admin/shared/components/badges";
import { Pagination } from "@/shared/ui/pagination";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { COLORS, BRAND_DARK, BRAND_LIGHT, ERR, INFO, WARN } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import type { PageResponse } from "@/shared/api/response";
import type { PaymentsListFilter } from "@/features/admin/payments/api/views";
import type { PaymentTransaction, PaymentTxStatus } from "@kasirmu/types";

const STATUS_META: Record<
  PaymentTxStatus,
  { label: string; color: string; bg: string; icon: typeof CheckCircle2 }
> = {
  succeeded: { label: "Succeeded", color: BRAND_DARK, bg: BRAND_LIGHT, icon: CheckCircle2 },
  failed: { label: "Failed", color: ERR, bg: COLORS.roseErrBg, icon: XCircle },
  refunded: { label: "Refunded", color: INFO, bg: COLORS.skyBg, icon: RefreshCw },
  partially_refunded: {
    label: "Partial Refund",
    color: INFO,
    bg: COLORS.skyBg,
    icon: RefreshCw,
  },
  pending: { label: "Pending", color: WARN, bg: COLORS.goldBg3, icon: Clock },
};

interface PaymentLogTableProps {
  transactions: PaymentTransaction[];
  meta: PageResponse<PaymentTransaction>["metadata"];
  filter: PaymentsListFilter;
}

export function PaymentLogTable({ transactions, meta, filter }: PaymentLogTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(filter.q ?? "");

  /** Tulis filter ke URL → Server Component re-fetch. Reset page kecuali diatur. */
  const setParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === "" || v === "all") next.delete(k);
        else next.set(k, v);
      }
      if (!("page" in updates)) next.delete("page");
      startTransition(() => {
        router.push(next.toString() ? `${pathname}?${next}` : pathname);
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

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-lg p-3 mb-3 flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-50">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari payment ID, invoice, owner, atau bisnis..."
            className="w-full pl-8 pr-3 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
          />
        </div>
        <SearchableSelect
          className="min-w-36"
          value={filter.status ?? "all"}
          onChange={(v) => setParams({ status: v })}
          options={[
            { value: "all", label: "Semua Status" },
            { value: "succeeded", label: "Succeeded" },
            { value: "failed", label: "Failed" },
            { value: "refunded", label: "Refunded" },
            { value: "partially_refunded", label: "Partial Refund" },
            { value: "pending", label: "Pending" },
          ]}
        />
        <SearchableSelect
          className="min-w-36"
          value={filter.method ?? "all"}
          onChange={(v) => setParams({ method: v })}
          options={[
            { value: "all", label: "Semua Method" },
            { value: "auto_debit", label: "Auto-debit" },
            { value: "card", label: "Kartu" },
            { value: "bank_transfer", label: "Bank Transfer" },
            { value: "qris", label: "QRIS" },
            { value: "ewallet", label: "E-Wallet" },
          ]}
        />
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-240">
            <thead>
              <tr className="border-b border-gray-200" style={{ background: COLORS.gray25 }}>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Payment ID
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Invoice
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Owner
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Paket
                </th>
                <th className="text-right text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Jumlah
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Method
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Tanggal
                </th>
                <th />
              </tr>
            </thead>
            <tbody>
              {transactions.map((p) => {
                const meta = STATUS_META[p.status];
                const Icon = meta.icon;
                return (
                  <tr
                    key={p.id}
                    className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer last:border-b-0"
                  >
                    <td className="px-4 py-3 font-mono text-[11.5px] text-gray-600">
                      <Link href={`/admin/payments/${p.invoiceId}`} className="block">
                        {p.payNo}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11.5px] text-gray-700">
                      <Link href={`/admin/payments/${p.invoiceId}`} className="block">
                        {p.invoiceNo}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0"
                          style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
                        >
                          {p.ownerAvatar}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-gray-900 truncate">
                            {p.ownerName}
                          </div>
                          <div className="text-[11px] text-gray-500 truncate">{p.business}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <PaketBadge paket={p.paket} />
                    </td>
                    <td className="px-4 py-3 text-right text-[12.5px] text-gray-900 font-mono">
                      {fmtRp(p.amount)}
                      {p.refundedAmount && p.refundedAmount > 0 && (
                        <div className="text-[10px]" style={{ color: INFO }}>
                          -{fmtRp(p.refundedAmount)} refund
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium"
                        style={{ background: meta.bg, color: meta.color }}
                      >
                        <Icon size={11} />
                        {meta.label}
                      </span>
                      {p.attempts > 1 && (
                        <div className="text-[10px] text-gray-400 mt-0.5">
                          {p.attempts}x percobaan
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[12px] text-gray-600">{p.methodLabel}</td>
                    <td className="px-4 py-3 text-[12px] text-gray-500">{p.createdAt}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 rounded hover:bg-gray-100"
                      >
                        <MoreVertical size={14} className="text-gray-400" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {isPending && (
          <div className="flex items-center justify-center py-3 gap-2 text-[12px] text-gray-400 border-t border-gray-100">
            <Loader2 size={14} className="animate-spin" /> Memuat...
          </div>
        )}
        {!isPending && transactions.length === 0 && (
          <div className="text-center py-12 text-[12px] text-gray-500">
            Tidak ada transaksi yang cocok.
          </div>
        )}
        <Pagination
          total={meta.totalElements}
          page={meta.page + 1}
          pageSize={meta.size}
          onChange={(p) => setParams({ page: String(p - 1) })}
        />
      </div>
    </>
  );
}
