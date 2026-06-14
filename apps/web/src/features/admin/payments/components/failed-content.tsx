"use client";

import { AlertCircle, Receipt } from "lucide-react";
import Link from "next/link";
import { COLORS, BRAND, ERR } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import type {
  FailedQueueFilter,
  FailedQueueView,
} from "@/features/admin/payments/api/views";
import { FailedPaymentList } from "./failed-payment-list";

export function FailedContent({
  initialData,
  filter,
}: {
  initialData: FailedQueueView;
  filter: FailedQueueFilter;
}) {
  const { failed, counts, totalFailed, totalFailedAmount, totalAttempts, stats, totalTx } =
    initialData;

  return (
    <>
      <div className="flex gap-1 border-b border-gray-200 mt-4 mb-5 overflow-x-auto whitespace-nowrap">
        <Link
          href="/admin/payments"
          className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 -mb-px transition"
          style={{ borderColor: "transparent", color: COLORS.gray500 }}
        >
          <Receipt size={13} />
          Payment Log
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">
            {totalTx}
          </span>
        </Link>
        <span
          className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 -mb-px"
          style={{ borderColor: BRAND, color: BRAND }}
        >
          <AlertCircle size={13} />
          Failed Payment Queue
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full text-white font-medium"
            style={{ background: ERR }}
          >
            {stats?.failedCount ?? 0}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Total Failed</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: ERR }}>
            {totalFailed}
          </div>
          <div className="text-[10px] text-gray-400 mt-0.5">butuh tindakan</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Outstanding Amount</div>
          <div className="text-[18px] font-medium text-gray-900 mt-1">{fmtRp(totalFailedAmount)}</div>
          <div className="text-[10px] text-gray-400 mt-0.5">belum tertagih</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Total Retry Attempts</div>
          <div className="text-[18px] font-medium text-gray-900 mt-1">{totalAttempts}</div>
          <div className="text-[10px] text-gray-400 mt-0.5">across {totalFailed} invoice</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Refunded</div>
          <div className="text-[18px] font-medium text-gray-700 mt-1">
            {fmtRp(stats?.refundedAmount ?? 0)}
          </div>
          <div className="text-[10px] text-gray-400 mt-0.5">period ini</div>
        </div>
      </div>

      <FailedPaymentList
        payments={failed}
        counts={counts}
        total={totalFailed}
        filter={filter}
      />
    </>
  );
}
