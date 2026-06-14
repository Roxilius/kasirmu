"use client";

import { AlertCircle, CreditCard, Download, Plus } from "lucide-react";
import Link from "next/link";
import { COLORS, BRAND, ERR } from "@/shared/lib/theme";
import type {
  PendingQueueFilter,
  PendingQueueView,
} from "@/features/admin/subscriptions/api/views";
import { PendingQueue } from "./pending-queue";

export function PendingQueuePage({
  initialData,
  filter,
}: {
  initialData: PendingQueueView;
  filter: PendingQueueFilter;
}) {
  const { actions, counts, total, pendingStats: stats, subsTotal } = initialData;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-1">
        <div>
          <h1 className="text-[22px] font-medium text-gray-900">Subscription Management</h1>
          <p className="text-[13px] text-gray-500">
            Pantau semua subscription aktif, kelola perubahan, review aksi yang butuh approval.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] border border-gray-200 rounded-md hover:bg-gray-50"
          >
            <Download size={13} />
            Export
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] text-white rounded-md"
            style={{ background: BRAND }}
          >
            <Plus size={13} />
            Create Manual Sub
          </button>
        </div>
      </div>

      <div className="flex gap-1 border-b border-gray-200 mt-4 mb-5 overflow-x-auto whitespace-nowrap">
        <Link
          href="/admin/subscriptions"
          className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 -mb-px transition"
          style={{ borderColor: "transparent", color: COLORS.gray500 }}
        >
          <CreditCard size={13} />
          All Subscriptions
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">
            {subsTotal}
          </span>
        </Link>
        <span
          className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 -mb-px"
          style={{ borderColor: BRAND, color: BRAND }}
        >
          <AlertCircle size={13} />
          Pending Action Queue
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full text-white font-medium"
            style={{ background: ERR }}
          >
            {total}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Total Pending</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: ERR }}>
            {stats.total}
          </div>
          <div className="text-[10px] text-gray-400 mt-0.5">butuh review admin</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Priority Tinggi</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: ERR }}>
            {stats.highPriority}
          </div>
          <div className="text-[10px] text-gray-400 mt-0.5">aksi cepat</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Avg Age</div>
          <div className="text-[18px] font-medium text-gray-700 mt-1">{`${stats.avgAgeDays} hari`}</div>
          <div className="text-[10px] text-gray-400 mt-0.5">target: &lt; 2 hari</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Outstanding Amount</div>
          <div className="text-[18px] font-medium text-gray-900 mt-1">
            {`Rp ${(stats.outstandingAmount / 1_000_000).toFixed(1)} jt`}
          </div>
          <div className="text-[10px] text-gray-400 mt-0.5">payment/refund pending</div>
        </div>
      </div>

      <PendingQueue actions={actions} counts={counts} total={total} filter={filter} />
    </div>
  );
}
