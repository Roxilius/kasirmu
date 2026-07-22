"use client";

import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Mail,
  Receipt as ReceiptIcon,
  RefreshCw,
  Wallet,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { PaketBadge } from "@/features/admin/shared/components/badges";
import { useBreadcrumbLabel } from "@/features/admin/shared/components/breadcrumb-context";
import { InfoRow } from "@/shared/ui/kpi-card";
import { createRefundAction } from "@/features/admin/payments/actions";
import type { InvoiceDetailView as InvoiceDetailViewData } from "@/features/admin/payments/api/views";
import {
  BRAND,
  BRAND_DARK,
  BRAND_LIGHT,
  ERR,
  ERR_BG,
  INFO,
  INFO_BG,
  WARN,
  WARN_BG,
} from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import { RefundForm } from "./refund-form";

const INVOICE_STATUS_META = {
  paid: { label: "Paid", bg: BRAND_LIGHT, color: BRAND_DARK, icon: CheckCircle2 },
  unpaid: { label: "Unpaid", bg: WARN_BG, color: WARN, icon: Clock },
  overdue: { label: "Overdue", bg: ERR_BG, color: ERR, icon: XCircle },
  refunded: { label: "Refunded", bg: INFO_BG, color: INFO, icon: RefreshCw },
  partially_refunded: { label: "Partial Refund", bg: INFO_BG, color: INFO, icon: RefreshCw },
} as const;

export function InvoiceDetailView({ initialData }: { initialData: InvoiceDetailViewData }) {
  const { invoice, payment, refunds } = initialData;

  useBreadcrumbLabel(invoice.id, invoice.invoiceNo);

  const { totalRefunded, refundable, canRefund } = useMemo(() => {
    const total = refunds.filter((r) => r.status === "approved").reduce((s, r) => s + r.amount, 0);
    const refundable = Math.max(0, invoice.total - total);
    return {
      totalRefunded: total,
      refundable,
      canRefund:
        (invoice.status === "paid" || invoice.status === "partially_refunded") && refundable > 0,
    };
  }, [invoice, refunds]);

  const statusMeta = INVOICE_STATUS_META[invoice.status];
  const StatusIcon = statusMeta.icon;

  return (
    <div>
      <Link
        href="/admin/payments"
        className="flex items-center gap-1 text-[12px] text-gray-500 hover:text-gray-900 mb-3"
      >
        <ArrowLeft size={13} />
        Kembali ke Payment Log
      </Link>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-3">
        <div className="flex flex-col md:flex-row md:items-start gap-4">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div
              className="w-12 h-12 rounded-md flex items-center justify-center shrink-0"
              style={{ background: BRAND_LIGHT }}
            >
              <ReceiptIcon size={20} style={{ color: BRAND }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="font-mono text-[12px] text-gray-500">{invoice.invoiceNo}</span>
                <span
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium"
                  style={{ background: statusMeta.bg, color: statusMeta.color }}
                >
                  <StatusIcon size={11} />
                  {statusMeta.label}
                </span>
                <PaketBadge paket={invoice.paket} />
              </div>
              <div className="text-[15px] font-medium text-gray-900">
                {invoice.ownerName} — {invoice.business}
              </div>
              <div className="flex items-center gap-3 mt-1.5 text-[12px] text-gray-500 flex-wrap">
                <span className="flex items-center gap-1">
                  <Mail size={11} />
                  {invoice.ownerEmail}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={11} />
                  Issued {invoice.issuedAt}
                </span>
                <span className="flex items-center gap-1">
                  <Building2 size={11} />
                  {invoice.period}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap md:justify-end">
            <button
              type="button"
              className="flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] border border-gray-200 rounded-md hover:bg-gray-50"
            >
              <Download size={12} />
              Download PDF
            </button>
            <Link
              href={`/admin/subscriptions/${invoice.subId}`}
              className="flex items-center gap-1 px-2.5 py-1.5 text-[11.5px] border border-gray-200 rounded-md hover:bg-gray-50"
            >
              Lihat Subscription
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-3">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-5">
          <div className="text-[11px] uppercase tracking-wider text-gray-400 font-medium mb-3">
            Rincian Invoice
          </div>
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-[10.5px] font-medium text-gray-500 px-1 py-2 uppercase tracking-wider">
                  Deskripsi
                </th>
                <th className="text-right text-[10.5px] font-medium text-gray-500 px-1 py-2 uppercase tracking-wider">
                  Jumlah
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100">
                <td className="px-1 py-2.5">
                  <div className="text-[13px] text-gray-900">
                    Subscription {invoice.paket} — {invoice.period}
                  </div>
                  <div className="text-[11px] text-gray-500">Sub: {invoice.subNo}</div>
                </td>
                <td className="px-1 py-2.5 text-right font-mono text-gray-900">
                  {fmtRp(invoice.amount)}
                </td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="px-1 py-2 text-gray-500">PPN 10%</td>
                <td className="px-1 py-2 text-right font-mono text-gray-700">
                  {fmtRp(invoice.tax)}
                </td>
              </tr>
              <tr>
                <td className="px-1 py-3 text-[13px] font-medium text-gray-900">Total</td>
                <td className="px-1 py-3 text-right font-mono text-[15px] font-medium text-gray-900">
                  {fmtRp(invoice.total)}
                </td>
              </tr>
              {totalRefunded > 0 && (
                <>
                  <tr className="border-t border-gray-100">
                    <td className="px-1 py-2 text-[12px]" style={{ color: INFO }}>
                      Refunded
                    </td>
                    <td className="px-1 py-2 text-right font-mono" style={{ color: INFO }}>
                      -{fmtRp(totalRefunded)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-1 py-2 text-[12px] font-medium text-gray-700">Net</td>
                    <td className="px-1 py-2 text-right font-mono text-[13px] font-medium text-gray-900">
                      {fmtRp(invoice.total - totalRefunded)}
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="text-[11px] uppercase tracking-wider text-gray-400 font-medium mb-3">
            Pembayaran
          </div>
          <div className="space-y-2.5 text-[12.5px]">
            <InfoRow label="Method" value={invoice.paymentMethod} />
            <InfoRow label="Due Date" value={invoice.dueAt} />
            {payment && (
              <>
                <InfoRow
                  label="Payment No"
                  value={<span className="font-mono">{payment.payNo}</span>}
                />
                <InfoRow
                  label="Attempts"
                  value={
                    payment.attempts > 1
                      ? `${payment.attempts}x (terakhir gagal)`
                      : `${payment.attempts}x`
                  }
                />
                {payment.settledAt && <InfoRow label="Settled" value={payment.settledAt} />}
                {payment.failureMessage && (
                  <div
                    className="rounded-md p-2.5 mt-2 text-[11.5px]"
                    style={{ background: ERR_BG, color: ERR }}
                  >
                    <div className="font-medium mb-0.5">Alasan gagal</div>
                    <div>{payment.failureMessage}</div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-3">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-[14px] font-medium text-gray-900">Riwayat Refund</div>
            <div className="text-[11px] text-gray-500">
              {refunds.length} refund tercatat untuk invoice ini
            </div>
          </div>
        </div>
        {refunds.length === 0 ? (
          <div className="text-center py-6 text-[12px] text-gray-500">
            Belum ada refund untuk invoice ini.
          </div>
        ) : (
          <div className="relative pl-6">
            <div className="absolute left-2 top-1 bottom-1 w-px bg-gray-200" />
            <div className="space-y-3">
              {refunds.map((r) => (
                <div key={r.id} className="relative">
                  <div
                    className="absolute -left-5.5 top-0.5 w-4 h-4 rounded-full bg-white border-2 flex items-center justify-center"
                    style={{ borderColor: r.status === "approved" ? BRAND : WARN }}
                  >
                    <Wallet size={9} style={{ color: r.status === "approved" ? BRAND : WARN }} />
                  </div>
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px] font-medium text-gray-900">
                          Refund {fmtRp(r.amount)}
                        </span>
                        <span className="font-mono text-[10.5px] text-gray-400">{r.refundNo}</span>
                        <span
                          className="text-[10.5px] px-1.5 py-0.5 rounded-full font-medium capitalize"
                          style={
                            r.status === "approved"
                              ? { background: BRAND_LIGHT, color: BRAND_DARK }
                              : r.status === "pending"
                                ? { background: WARN_BG, color: WARN }
                                : { background: ERR_BG, color: ERR }
                          }
                        >
                          {r.status}
                        </span>
                      </div>
                      <div className="text-[12px] text-gray-600 mt-0.5">{r.reason}</div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        {r.requestedAt} · by {r.requestedBy}
                        {r.processedAt && ` · diproses ${r.processedAt}`}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {canRefund && payment && (
        <RefundForm
          invoiceId={invoice.id}
          paymentId={payment.id}
          maxAmount={refundable}
          totalAmount={invoice.total}
          onSubmit={(input) => createRefundAction(invoice.id, input)}
        />
      )}
    </div>
  );
}
