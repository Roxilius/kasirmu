"use client";

import { AlertCircle, CreditCard, Download, Plus } from "lucide-react";
import Link from "next/link";
import { COLORS, BRAND, ERR } from "@/shared/lib/theme";
import type {
  SubscriptionsListFilter,
  SubscriptionsListView,
} from "@/features/admin/subscriptions/api/views";
import { SubscriptionListTable } from "./subscription-list-table";

export function SubscriptionListPage({
  initialData,
  filter,
}: {
  initialData: SubscriptionsListView;
  filter: SubscriptionsListFilter;
}) {
  const { page, subStats: stats, pendingTotal } = initialData;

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
        <span
          className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 -mb-px"
          style={{ borderColor: BRAND, color: BRAND }}
        >
          <CreditCard size={13} />
          All Subscriptions
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">
            {page.metadata.totalElements}
          </span>
        </span>
        <Link
          href="/admin/subscriptions/queue"
          className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 -mb-px transition"
          style={{ borderColor: "transparent", color: COLORS.gray500 }}
        >
          <AlertCircle size={13} />
          Pending Action Queue
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full text-white font-medium"
            style={{ background: ERR }}
          >
            {pendingTotal}
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Active</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: COLORS.brandDark2 }}>
            {stats.active}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Trial</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: COLORS.goldFg }}>
            {stats.trial}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Past Due</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: ERR }}>
            {stats.pastDue}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Cancelled</div>
          <div className="text-[18px] font-medium text-gray-700 mt-1">{stats.cancelled}</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">MRR Total</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: COLORS.brandDark2 }}>
            {`Rp ${(stats.mrrTotal / 1_000_000).toFixed(1)} jt`}
          </div>
        </div>
      </div>

      <SubscriptionListTable
        subscriptions={page.content}
        meta={page.metadata}
        filter={filter}
      />
    </div>
  );
}
