"use client";

import { AlertCircle, Receipt } from "lucide-react";
import Link from "next/link";
import { COLORS, BRAND, BRAND_DARK, ERR, WARN } from "@/shared/lib/theme";
import { fmtNumber } from "@/shared/lib/format";
import type {
  PaymentsListFilter,
  PaymentsScreenView,
} from "@/features/admin/payments/api/views";
import { PaymentLogTable } from "./payment-log-table";

export function PaymentsContent({
  initialData,
  filter,
}: {
  initialData: PaymentsScreenView;
  filter: PaymentsListFilter;
}) {
  const { page, stats } = initialData;

  return (
    <>
      <div className="flex gap-1 border-b border-gray-200 mt-4 mb-5 overflow-x-auto whitespace-nowrap">
        <span
          className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 -mb-px"
          style={{ borderColor: BRAND, color: BRAND }}
        >
          <Receipt size={13} />
          Payment Log
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">
            {page.metadata.totalElements}
          </span>
        </span>
        <Link
          href="/admin/payments/failed"
          className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 -mb-px transition"
          style={{ borderColor: "transparent", color: COLORS.gray500 }}
        >
          <AlertCircle size={13} />
          Failed Payment Queue
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full text-white font-medium"
            style={{ background: ERR }}
          >
            {stats?.failedCount ?? 0}
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Total Transaksi</div>
          <div className="text-[18px] font-medium text-gray-900 mt-1">{stats?.totalTx ?? 0}</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Sukses</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: BRAND_DARK }}>
            {stats?.succeededCount ?? 0}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Gagal</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: ERR }}>
            {stats?.failedCount ?? 0}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Pending</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: WARN }}>
            {stats?.pendingCount ?? 0}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Net Revenue</div>
          <div className="text-[16px] font-medium mt-1" style={{ color: BRAND_DARK }}>
            Rp {fmtNumber(stats?.netRevenue ?? 0)}
          </div>
          <div className="text-[10px] text-gray-400 mt-0.5">setelah refund</div>
        </div>
      </div>

      <PaymentLogTable
        transactions={page.content}
        meta={page.metadata}
        filter={filter}
      />
    </>
  );
}
