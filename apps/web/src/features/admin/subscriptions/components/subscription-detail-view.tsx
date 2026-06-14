"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Clock,
  CreditCard,
  Hourglass,
  Mail,
  RefreshCw,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { PaketBadge, StatusBadge } from "@/features/admin/shared/components/badges";
import { useBreadcrumbLabel } from "@/features/admin/shared/components/breadcrumb-context";
import type { SubscriptionDetailView as SubscriptionDetailViewData } from "@/features/admin/subscriptions/api/views";
import { COLORS, BRAND, BRAND_DARK, BRAND_LIGHT, ERR, ERR_BG } from "@/shared/lib/theme";
import { fmtNumber, fmtRp } from "@/shared/lib/format";
import { SubscriptionDetailTabs } from "./subscription-detail-tabs";

export function SubscriptionDetailView({
  initialData,
}: {
  initialData: SubscriptionDetailViewData;
}) {
  const { subscription: sub, billing, changes, pendingActions } = initialData;

  useBreadcrumbLabel(sub.id, sub.subNo);

  return (
    <div>
      <Link
        href="/admin/subscriptions"
        className="flex items-center gap-1 text-[12px] text-gray-500 hover:text-gray-900 mb-3"
      >
        <ArrowLeft size={13} />
        Kembali ke list
      </Link>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-3">
        <div className="flex flex-col md:flex-row md:items-start gap-4">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div
              className="w-12 h-12 rounded-md flex items-center justify-center shrink-0"
              style={{ background: BRAND_LIGHT }}
            >
              <CreditCard size={20} style={{ color: BRAND }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="font-mono text-[11.5px] text-gray-500">{sub.subNo}</span>
                <StatusBadge status={sub.status} />
                <PaketBadge paket={sub.paket} />
                {sub.yearlyDiscount && (
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                    style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
                  >
                    Yearly -20%
                  </span>
                )}
              </div>
              <div className="text-[15px] font-medium text-gray-900">
                {sub.ownerName} — {sub.business}
              </div>
              <div className="flex items-center gap-3 mt-1.5 text-[12px] text-gray-500 flex-wrap">
                <span className="flex items-center gap-1">
                  <Mail size={11} />
                  {sub.ownerEmail}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={11} />
                  Dimulai {sub.startDate}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={11} />
                  {sub.monthsActive} bulan aktif
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap md:justify-end">
            {sub.status === "trial" && (
              <button
                type="button"
                className="flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] border border-gray-200 rounded-md hover:bg-gray-50"
              >
                <Hourglass size={12} />
                Extend Trial
              </button>
            )}
            {sub.status === "active" && (
              <button
                type="button"
                className="flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] border border-gray-200 rounded-md hover:bg-gray-50"
              >
                <RefreshCw size={12} />
                Force Renew
              </button>
            )}
            <button
              type="button"
              className="flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] border border-gray-200 rounded-md hover:bg-gray-50"
            >
              <ArrowUpRight size={12} />
              Ubah Paket
            </button>
            {sub.status !== "cancelled" && (
              <button
                type="button"
                className="flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] border rounded-md"
                style={{ borderColor: COLORS.roseSoft, color: ERR }}
              >
                <XCircle size={12} />
                Terminate
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-[11px] text-gray-500 mb-1">Period Sekarang</div>
          <div className="text-[13px] font-medium text-gray-900">{sub.currentPeriod}</div>
          <div className="text-[11px] text-gray-400 mt-1">
            {sub.cycle === "yearly"
              ? "Yearly billing"
              : sub.cycle === "trial"
                ? "Trial period"
                : "Monthly billing"}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-[11px] text-gray-500 mb-1">Next Billing</div>
          <div
            className="text-[13px] font-medium"
            style={{ color: sub.status === "past_due" ? ERR : COLORS.gray900 }}
          >
            {sub.nextBilling}
          </div>
          <div className="text-[11px] text-gray-400 mt-1">Method: {sub.paymentMethod}</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-[11px] text-gray-500 mb-1">MRR</div>
          <div className="text-[16px] font-medium text-gray-900">
            {sub.mrr ? fmtRp(sub.mrr) : "Rp 0"}
          </div>
          <div className="text-[11px] text-gray-400 mt-1">
            {sub.cycle === "yearly" ? "(annualized monthly)" : "per bulan"}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-[11px] text-gray-500 mb-1">Lifetime Value</div>
          <div className="text-[16px] font-medium text-gray-900">{fmtRp(sub.totalPaid)}</div>
          <div className="text-[11px] text-gray-400 mt-1">
            {sub.monthsActive} bulan akumulasi
          </div>
        </div>
      </div>

      {sub.status === "past_due" && (
        <div
          className="rounded-lg p-3 mb-3 flex items-start gap-2.5 border"
          style={{ background: ERR_BG, borderColor: COLORS.roseSoft }}
        >
          <AlertTriangle size={16} style={{ color: ERR }} className="shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="text-[13px] font-medium" style={{ color: ERR }}>
              Payment overdue — Rp {fmtNumber(sub.pastDueAmount ?? 0)} belum terbayar
            </div>
            <div className="text-[12px] mt-0.5" style={{ color: COLORS.roseDark2 }}>
              Auto-charge gagal 3 kali. Grace period berakhir 18 Mei 2026. Akun akan auto-suspend
              jika belum terbayar.
            </div>
          </div>
          <button
            type="button"
            className="px-3 py-1.5 text-[11.5px] text-white rounded font-medium"
            style={{ background: ERR }}
          >
            Retry Charge Sekarang
          </button>
        </div>
      )}

      <SubscriptionDetailTabs billing={billing} changes={changes} pending={pendingActions} />
    </div>
  );
}
