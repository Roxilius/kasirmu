"use client";

import {
  AlertCircle,
  AlertTriangle,
  Phone,
  RefreshCw,
  Shield,
  Wallet,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { PaketBadge } from "@/features/admin/shared/components/badges";
import { COLORS, BRAND, BRAND_DARK, BRAND_LIGHT, ERR } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import type { FailedQueueFilter } from "@/features/admin/payments/api/views";
import type { FailureReason, PaymentTransaction } from "@kasirmu/types";

const REASON_META: Record<FailureReason, { label: string; icon: LucideIcon }> = {
  insufficient_funds: { label: "Saldo tidak cukup", icon: Wallet },
  card_declined: { label: "Kartu ditolak", icon: XCircle },
  card_expired: { label: "Kartu kadaluwarsa", icon: AlertTriangle },
  bank_error: { label: "Error bank", icon: AlertCircle },
  fraud_suspected: { label: "Dispute / Fraud", icon: Shield },
  user_cancelled: { label: "Dibatalkan owner", icon: XCircle },
};

interface FailedPaymentListProps {
  payments: PaymentTransaction[];
  counts: Record<string, number>;
  total: number;
  filter: FailedQueueFilter;
}

export function FailedPaymentList({ payments, counts, total, filter }: FailedPaymentListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isNavPending, startNav] = useTransition();
  const [, startRetry] = useTransition();

  /** Tulis filter ke URL → Server Component re-fetch (SSR). */
  const setParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === "" || v === "all") next.delete(k);
        else next.set(k, v);
      }
      startNav(() => {
        router.push(next.toString() ? `${pathname}?${next}` : pathname);
      });
    },
    [params, pathname, router],
  );

  const activeReason: FailureReason | "all" = filter.reason ?? "all";

  const filterPills: { id: FailureReason | "all"; label: string; count: number }[] = [
    { id: "all", label: "Semua", count: total },
    ...(Object.keys(REASON_META) as FailureReason[]).map((id) => ({
      id,
      label: REASON_META[id].label,
      count: counts[id] ?? 0,
    })),
  ];

  function handleRetry(id: string) {
    setPendingId(id);
    startRetry(() => {
      // TODO: integrate with retryPaymentCharge(id) once backend is wired up.
      console.info("[payments] retry charge", id);
      setTimeout(() => setPendingId(null), 800);
    });
  }

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-3 flex-wrap">
        {filterPills.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setParams({ reason: t.id })}
            className="px-3 py-1.5 rounded-md text-[12px] font-medium border transition"
            style={
              activeReason === t.id
                ? { background: BRAND, color: "white", borderColor: BRAND }
                : { background: "white", color: COLORS.gray600, borderColor: COLORS.gray200 }
            }
          >
            {t.label} <span className="ml-1 text-[10px] opacity-75">{t.count}</span>
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {isNavPending && (
          <div className="flex items-center justify-center py-3 gap-2 text-[12px] text-gray-400">
            <Loader2 size={14} className="animate-spin" /> Memuat...
          </div>
        )}
        {payments.map((p) => {
          const reasonMeta = p.failureReason ? REASON_META[p.failureReason] : null;
          const Icon = reasonMeta?.icon ?? XCircle;
          const busy = pendingId === p.id;
          return (
            <div
              key={p.id}
              className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:border-gray-300 transition"
            >
              <div className="p-4 flex flex-col sm:flex-row sm:items-start gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: COLORS.roseErrBg }}
                >
                  <Icon size={18} style={{ color: ERR }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-[13px] font-medium text-gray-900">
                      {reasonMeta?.label ?? "Failed"}
                    </span>
                    <span className="text-[10.5px] text-gray-400 font-mono">{p.payNo}</span>
                    <span className="text-[10.5px] text-gray-400">·</span>
                    <span className="text-[10.5px] text-gray-400 font-mono">{p.invoiceNo}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-medium shrink-0"
                      style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
                    >
                      {p.ownerAvatar}
                    </div>
                    <span className="text-[12.5px] text-gray-700">{p.ownerName}</span>
                    <span className="text-gray-300">·</span>
                    <span className="text-[12px] text-gray-500">{p.business}</span>
                    <PaketBadge paket={p.paket} />
                  </div>
                  <div className="text-[12.5px] text-gray-700">{p.failureMessage}</div>
                  <div className="mt-2 flex items-center gap-3 text-[11.5px] flex-wrap">
                    <div>
                      <span className="text-gray-400">Jumlah:</span>{" "}
                      <span className="text-gray-900 font-medium">{fmtRp(p.amount)}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Retry:</span>{" "}
                      <span className="text-gray-900 font-medium">{p.attempts}x gagal</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Method:</span>{" "}
                      <span className="text-gray-900 font-medium">{p.methodLabel}</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-gray-400 mt-2">Terjadi {p.createdAt}</div>
                </div>
                <div className="flex flex-col gap-1.5 items-stretch shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRetry(p.id)}
                    className="px-3 py-1.5 text-[11.5px] text-white rounded font-medium disabled:opacity-60 flex items-center gap-1"
                    style={{ background: ERR }}
                  >
                    <RefreshCw size={11} className={busy ? "animate-spin" : ""} />
                    {busy ? "Retry..." : "Retry Charge"}
                  </button>
                  <Link
                    href={`/admin/payments/${p.invoiceId}`}
                    className="px-3 py-1.5 text-[11.5px] border border-gray-200 rounded text-gray-700 hover:bg-gray-50 flex items-center justify-center"
                  >
                    Lihat Invoice
                  </Link>
                  <button
                    type="button"
                    className="px-3 py-1.5 text-[11.5px] text-gray-500 hover:text-gray-900 flex items-center justify-center gap-1"
                  >
                    <Phone size={11} />
                    Kontak Owner
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {!isNavPending && payments.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-lg p-8 text-center text-[12px] text-gray-500">
            Tidak ada pembayaran gagal untuk filter ini.
          </div>
        )}
      </div>
    </div>
  );
}
