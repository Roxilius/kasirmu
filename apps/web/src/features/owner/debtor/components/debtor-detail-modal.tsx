"use client";

import { ArrowDownCircle, ArrowUpCircle, Loader2, X } from "lucide-react";
import { COLORS } from "@/shared/lib/theme";
import { useEffect, useState } from "react";
import type { DebtRecord, Member } from "@kasirmu/types";
import type { DebtorSummary } from "@/features/owner/debtor/types";
import type { PageMetadata } from "@/shared/api/response";
import { fetchDebtorDetailAction, fetchDebtorRecordsAction } from "@/features/owner/debtor/actions";
import { PaymentModal } from "./payment-modal";

const IDR = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
});

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface Props {
  debtor: DebtorSummary;
  onPayment: (memberId: string, amount: number, note?: string) => Promise<void>;
  onClose: () => void;
}

export function DebtorDetailModal({ debtor, onPayment, onClose }: Props) {
  const [member, setMember] = useState<Member | null>(null);
  const [records, setRecords] = useState<DebtRecord[]>([]);
  const [meta, setMeta] = useState<PageMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchDebtorDetailAction(debtor.memberId)
      .then((res) => {
        if (cancelled) return;
        setMember(res?.member ?? null);
        setRecords(res?.records.content ?? []);
        setMeta(res?.records.metadata ?? null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debtor.memberId]);

  async function loadMore() {
    if (!meta || meta.last || loadingMore) return;
    setLoadingMore(true);
    const next = await fetchDebtorRecordsAction(debtor.memberId, meta.page + 1, meta.size);
    if (next) {
      setRecords((prev) => [...prev, ...next.content]);
      setMeta(next.metadata);
    }
    setLoadingMore(false);
  }

  async function handlePayment(amount: number, note?: string) {
    await onPayment(debtor.memberId, amount, note);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4">
      <div className="bg-white w-full sm:rounded-xl shadow-xl sm:max-w-lg max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between px-5 pt-5 pb-4 border-b border-gray-100 shrink-0">
          <div>
            <div className="text-[15px] font-semibold text-gray-900">{debtor.memberName}</div>
            <div className="text-[12px] text-gray-500 mt-0.5">
              {debtor.memberTypeName} · {debtor.phone}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
          >
            <X size={16} />
          </button>
        </div>

        {/* Debt summary */}
        <div className="px-5 py-4 bg-orange-50 border-b border-orange-100 shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] text-orange-700 font-medium uppercase tracking-wide">
                Total Piutang
              </div>
              <div className="text-[22px] font-bold text-orange-600 mt-0.5">
                {member ? IDR.format(member.totalDebt) : IDR.format(debtor.totalDebt)}
              </div>
            </div>
            {(member?.totalDebt ?? debtor.totalDebt) > 0 && (
              <button
                type="button"
                onClick={() => setShowPayment(true)}
                className="px-4 py-2 text-[13px] font-medium text-white rounded-lg transition"
                style={{ background: COLORS.brand }}
              >
                Catat Pembayaran
              </button>
            )}
          </div>
        </div>

        {/* Records */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="text-[12px] font-medium text-gray-700 mb-3">Riwayat Transaksi</div>
          {loading ? (
            <div className="flex items-center justify-center py-8 gap-2 text-gray-400">
              <Loader2 size={14} className="animate-spin" />
              <span className="text-[12px]">Memuat...</span>
            </div>
          ) : records.length === 0 ? (
            <p className="text-[13px] text-gray-400 text-center py-8">
              Belum ada riwayat transaksi
            </p>
          ) : (
            <div className="space-y-2">
              {records.map((r) => (
                <div key={r.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                  <div
                    className={`mt-0.5 ${r.type === "debt" ? "text-orange-500" : "text-green-600"}`}
                  >
                    {r.type === "debt" ? (
                      <ArrowUpCircle size={16} />
                    ) : (
                      <ArrowDownCircle size={16} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`text-[12px] font-medium ${r.type === "debt" ? "text-orange-700" : "text-green-700"}`}
                        >
                          {r.type === "debt" ? "Piutang" : "Pembayaran"}
                        </span>
                        {r.kasirName && (
                          <span className="ml-1.5 text-[11px] text-gray-400">
                            via {r.kasirName}
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[13px] font-semibold shrink-0 ${r.type === "debt" ? "text-orange-600" : "text-green-600"}`}
                      >
                        {r.type === "debt" ? "+" : "-"}
                        {IDR.format(r.amount)}
                      </span>
                    </div>
                    {r.note && <div className="text-[11px] text-gray-500 mt-0.5">{r.note}</div>}
                    <div className="text-[10px] text-gray-400 mt-1">{formatDate(r.createdAt)}</div>
                  </div>
                </div>
              ))}
              {meta && !meta.last && (
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="w-full mt-1 py-2 text-[12px] font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-60 flex items-center justify-center gap-1.5"
                >
                  {loadingMore && <Loader2 size={13} className="animate-spin" />}
                  {loadingMore ? "Memuat..." : "Muat lebih"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && member && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-[15px] font-semibold text-gray-900 mb-4">Catat Pembayaran</h2>
            <PaymentModal
              debtor={{ ...debtor, totalDebt: member.totalDebt }}
              onSubmit={handlePayment}
              onClose={() => setShowPayment(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
