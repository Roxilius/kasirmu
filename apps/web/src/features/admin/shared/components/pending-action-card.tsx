"use client";

import {
  AlertCircle,
  ArrowDown,
  Image as ImageIcon,
  Receipt as ReceiptIcon,
  Shield,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import { PaketBadge, PriorityDot } from "@/features/admin/shared/components/badges";
import { ACTION_META } from "@/features/admin/pending-actions/constants";
import { fmtRp } from "@/shared/lib/format";
import { COLORS, BRAND_DARK, BRAND_LIGHT } from "@/shared/lib/theme";
import type { PendingAction, PendingActionType } from "@kasirmu/types";

const ACTION_ICONS: Record<PendingActionType, LucideIcon> = {
  failed_payment: AlertCircle,
  manual_upgrade: Upload,
  refund_request: ReceiptIcon,
  downgrade_request: ArrowDown,
  dispute: Shield,
};

export interface PendingActionCardProps {
  action: PendingAction;
  compact?: boolean;
}

export function PendingActionCard({ action, compact = false }: PendingActionCardProps) {
  const meta = ACTION_META[action.type];
  const Icon = ACTION_ICONS[action.type];
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:border-gray-300 transition">
      <div className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-start gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: meta.bg }}
          >
            <Icon size={18} style={{ color: meta.color }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-[13px] font-medium text-gray-900">{meta.label}</span>
              <PriorityDot priority={action.priority} />
              <span className="text-[10.5px] text-gray-400 font-mono">{action.actionNo}</span>
              <span className="text-[10.5px] text-gray-400">·</span>
              <span className="text-[11px] text-gray-500">{action.age}</span>
            </div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-medium shrink-0"
                style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
              >
                {action.ownerAvatar}
              </div>
              <span className="text-[12.5px] text-gray-700">{action.ownerName}</span>
              <span className="text-gray-300">·</span>
              <span className="text-[12px] text-gray-500">{action.business}</span>
              <PaketBadge paket={action.paket} />
              <span className="text-[10.5px] text-gray-400 font-mono">{action.subNo}</span>
            </div>
            <div className="text-[12.5px] text-gray-700">{action.reason}</div>

            {action.amount && (
              <div className="mt-2 flex items-center gap-3 text-[11.5px] flex-wrap">
                <div>
                  <span className="text-gray-400">Jumlah:</span>{" "}
                  <span className="text-gray-900 font-medium">{fmtRp(action.amount)}</span>
                </div>
                {action.attempts && (
                  <div>
                    <span className="text-gray-400">Retry:</span>{" "}
                    <span className="text-gray-900 font-medium">{action.attempts}x gagal</span>
                  </div>
                )}
                {action.targetPaket && (
                  <div className="flex items-center gap-1">
                    <span className="text-gray-400">Target:</span>
                    <PaketBadge paket={action.targetPaket} />
                  </div>
                )}
                {action.paidDate && (
                  <div>
                    <span className="text-gray-400">Dibayar:</span>{" "}
                    <span className="text-gray-900 font-medium">{action.paidDate}</span>
                  </div>
                )}
                {action.disputeId && (
                  <div>
                    <span className="text-gray-400">Dispute ID:</span>{" "}
                    <span className="text-gray-900 font-mono">{action.disputeId}</span>
                  </div>
                )}
              </div>
            )}

            {action.currentPaket && action.targetPaket && (
              <div className="mt-2 flex items-center gap-2 text-[11.5px]">
                <PaketBadge paket={action.currentPaket} />
                <ArrowDown size={11} className="text-gray-400" />
                <PaketBadge paket={action.targetPaket} />
              </div>
            )}

            {action.proofUrl && expanded && (
              <div className="mt-3 p-3 rounded-md border border-gray-200 bg-gray-50 flex items-center gap-2.5">
                <div
                  className="w-12 h-12 rounded flex items-center justify-center shrink-0"
                  style={{ background: "white", border: `0.5px solid ${COLORS.gray200}` }}
                >
                  <ImageIcon size={18} className="text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-medium text-gray-900">{action.proofUrl}</div>
                  <div className="text-[10.5px] text-gray-500">
                    Bukti transfer · upload {action.requestedAt}
                  </div>
                </div>
                <button
                  type="button"
                  className="px-2 py-1 text-[11px] border border-gray-200 rounded bg-white"
                >
                  Buka
                </button>
              </div>
            )}

            <div className="text-[11px] text-gray-400 mt-2">Requested {action.requestedAt}</div>
          </div>

          {!compact && (
            <div className="flex flex-col gap-1.5 items-stretch shrink-0">
              <button
                type="button"
                className="px-3 py-1.5 text-[11.5px] text-white rounded font-medium"
                style={{ background: meta.color }}
              >
                {meta.actions[1]}
              </button>
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="px-3 py-1.5 text-[11.5px] border border-gray-200 rounded text-gray-700 hover:bg-gray-50"
              >
                {meta.actions[0]}
              </button>
              <button
                type="button"
                className="px-3 py-1.5 text-[11.5px] text-gray-500 hover:text-gray-900"
              >
                {meta.actions[2]}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
