"use client";

import { AlertCircle, CheckCircle2, FileCheck, FileText, Receipt, XCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PendingActionCard } from "@/features/admin/shared/components/pending-action-card";
import { COLORS, BRAND, BRAND_DARK, ERR } from "@/shared/lib/theme";
import { useUrlTab } from "@/shared/hooks/use-url-tab";
import { fmtRp } from "@/shared/lib/format";
import type { BillingHistoryItem, ChangeLogItem, PendingAction } from "@kasirmu/types";

type TabId = "billing" | "changes" | "pending";

const TAB_IDS: TabId[] = ["billing", "changes", "pending"];

export interface SubscriptionDetailTabsProps {
  billing: BillingHistoryItem[];
  changes: ChangeLogItem[];
  pending: PendingAction[];
}

export function SubscriptionDetailTabs({ billing, changes, pending }: SubscriptionDetailTabsProps) {
  const [tab, setTab] = useUrlTab<TabId>(TAB_IDS, "billing");

  const tabs: { id: TabId; label: string; icon: LucideIcon; badge?: boolean }[] = [
    { id: "billing", label: `Billing History (${billing.length})`, icon: Receipt },
    { id: "changes", label: `Change Log (${changes.length})`, icon: FileText },
    {
      id: "pending",
      label: `Pending (${pending.length})`,
      icon: AlertCircle,
      badge: pending.length > 0,
    },
  ];

  return (
    <>
      <div className="flex gap-1 border-b border-gray-200 mb-4 overflow-x-auto whitespace-nowrap">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className="flex items-center gap-1.5 px-3 py-2 text-[12.5px] font-medium border-b-2 -mb-px transition"
              style={
                tab === t.id
                  ? { borderColor: BRAND, color: BRAND }
                  : { borderColor: "transparent", color: COLORS.gray500 }
              }
            >
              <Icon size={13} />
              {t.label}
              {t.badge && <span className="w-1.5 h-1.5 rounded-full" style={{ background: ERR }} />}
            </button>
          );
        })}
      </div>

      {tab === "billing" && <BillingTab billing={billing} />}
      {tab === "changes" && <ChangeLogTab changes={changes} />}
      {tab === "pending" && <PendingTab pending={pending} />}
    </>
  );
}

function BillingTab({ billing }: { billing: BillingHistoryItem[] }) {
  if (billing.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center text-[12px] text-gray-500">
        Belum ada riwayat pembayaran.
      </div>
    );
  }
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <table className="w-full">
        <thead style={{ background: COLORS.gray25 }}>
          <tr>
            <th className="text-left text-[10.5px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
              Invoice
            </th>
            <th className="text-left text-[10.5px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
              Periode
            </th>
            <th className="text-right text-[10.5px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
              Jumlah
            </th>
            <th className="text-left text-[10.5px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
              Status
            </th>
            <th className="text-left text-[10.5px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
              Tanggal
            </th>
            <th className="text-left text-[10.5px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
              Method
            </th>
            <th />
          </tr>
        </thead>
        <tbody>
          {billing.map((b, i) => (
            <tr
              key={`${b.invoiceNo ?? b.invoiceId ?? "-"}-${i}`}
              className="border-t border-gray-100 hover:bg-gray-50"
            >
              <td className="px-4 py-2.5 text-[12px] font-mono text-gray-700">
                {b.invoiceNo ?? "—"}
              </td>
              <td className="px-4 py-2.5 text-[12.5px] text-gray-900">{b.period}</td>
              <td className="px-4 py-2.5 text-right text-[12.5px] text-gray-900 font-mono">
                {fmtRp(b.amount)}
              </td>
              <td className="px-4 py-2.5">
                {b.status === "paid" && (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-medium"
                    style={{ color: BRAND_DARK }}
                  >
                    <CheckCircle2 size={11} />
                    Paid
                  </span>
                )}
                {b.status === "failed" && (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-medium"
                    style={{ color: ERR }}
                  >
                    <XCircle size={11} />
                    Failed
                  </span>
                )}
              </td>
              <td className="px-4 py-2.5 text-[12px] text-gray-500">
                {b.date}
                {b.failReason && (
                  <div className="text-[10px]" style={{ color: ERR }}>
                    {b.failReason}
                  </div>
                )}
              </td>
              <td className="px-4 py-2.5 text-[12px] text-gray-600">{b.method}</td>
              <td className="px-4 py-2.5 text-right">
                <button type="button" className="text-[11px] font-medium" style={{ color: BRAND }}>
                  PDF ↓
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ChangeLogTab({ changes }: { changes: ChangeLogItem[] }) {
  if (changes.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center text-[12px] text-gray-500">
        Belum ada perubahan tercatat.
      </div>
    );
  }
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5">
      <div className="relative pl-6">
        <div className="absolute left-2 top-1 bottom-1 w-px bg-gray-200" />
        <div className="space-y-3">
          {changes.map((c, i) => (
            <div key={`${c.date}-${i}`} className="relative">
              <div
                className="absolute -left-5.5 top-0.5 w-4 h-4 rounded-full bg-white border-2 flex items-center justify-center"
                style={{ borderColor: BRAND }}
              >
                <FileCheck size={9} style={{ color: BRAND }} />
              </div>
              <div className="text-[13px] font-medium text-gray-900">{c.event}</div>
              <div className="text-[12px] text-gray-600 mt-0.5">{c.detail}</div>
              <div className="text-[11px] text-gray-400 mt-0.5">
                {c.date} · by {c.actor}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PendingTab({ pending }: { pending: PendingAction[] }) {
  if (pending.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center text-[12px] text-gray-500">
        Tidak ada aksi pending untuk subscription ini.
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {pending.map((p) => (
        <PendingActionCard key={p.id} action={p} compact />
      ))}
    </div>
  );
}
