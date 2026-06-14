"use client";

import { CreditCard, RefreshCw, Smartphone, Wallet, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { COLORS, BRAND_DARK, BRAND_LIGHT, ERR_BG, WARN, WARN_BG } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import { useOwnerLiveActivity } from "@/features/owner/dashboard/hooks/use-owner-live-activity";
import type { KasirStatus } from "@/features/owner/kasir/types";
import type { TransactionMethod } from "@/features/owner/transaksi/types";

const METHOD_META: Record<TransactionMethod, { label: string; icon: LucideIcon; bg: string; color: string }> = {
  tunai: { label: "Tunai", icon: Wallet, bg: BRAND_LIGHT, color: BRAND_DARK },
  qris: { label: "QRIS", icon: Smartphone, bg: COLORS.skyBg, color: COLORS.skyFg },
  kartu: { label: "Kartu", icon: CreditCard, bg: WARN_BG, color: WARN },
  transfer: { label: "Transfer", icon: Zap, bg: COLORS.gray100, color: COLORS.gray600 },
};

const KASIR_STATUS_META: Record<KasirStatus, { label: string; bg: string; color: string }> = {
  active: { label: "Aktif", bg: BRAND_LIGHT, color: BRAND_DARK },
  break: { label: "Istirahat", bg: WARN_BG, color: WARN },
  closed: { label: "Selesai", bg: ERR_BG, color: COLORS.roseErrFg },
};

function formatLastUpdated(d: Date | null): string {
  if (!d) return "—";
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function LiveActivity() {
  const { data, loading, lastUpdated, refresh } = useOwnerLiveActivity();

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-48 text-[13px] text-gray-400">
        Memuat data...
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ background: BRAND_DARK }}
          />
          <span className="text-[13px] text-gray-600">
            Update otomatis setiap 30 detik
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-gray-400">
            Terakhir: {formatLastUpdated(lastUpdated)}
          </span>
          <button
            type="button"
            onClick={refresh}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] border border-gray-200 rounded-md hover:bg-gray-50"
          >
            <RefreshCw size={11} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Transaksi Terbaru */}
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="text-[14px] font-medium text-gray-900 mb-1">Transaksi Terbaru</div>
          <div className="text-[11px] text-gray-500 mb-3">Semua outlet · real-time</div>
          <div className="space-y-1">
            {data.recentTransactions.map((txn) => {
              const method = METHOD_META[txn.method];
              const MethodIcon = method.icon;
              return (
                <div
                  key={txn.id}
                  className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0"
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: method.bg }}
                  >
                    <MethodIcon size={13} style={{ color: method.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] text-gray-800">
                      <span className="font-medium">{txn.outlet}</span>
                      <span className="text-gray-400"> · {txn.kasir}</span>
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {txn.itemCount} item · {method.label}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[13px] font-medium text-gray-900">{fmtRp(txn.total)}</div>
                    <div className="text-[11px] text-gray-400">{txn.time}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Kasir Aktif */}
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="text-[14px] font-medium text-gray-900 mb-1">Kasir Aktif</div>
          <div className="text-[11px] text-gray-500 mb-3">
            {data.activeKasirs.length} kasir sedang bertugas
          </div>
          <div className="space-y-2">
            {data.activeKasirs.map((k) => {
              const statusMeta = KASIR_STATUS_META[k.status];
              return (
                <div
                  key={k.id}
                  className="flex items-start gap-3 py-2.5 px-3 rounded-lg border border-gray-100"
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0"
                    style={{ background: k.avatarBg, color: COLORS.brandDark }}
                  >
                    {k.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-medium text-gray-900">{k.name}</span>
                      <span
                        className="text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                        style={{ background: statusMeta.bg, color: statusMeta.color }}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-400">{k.outlet}</div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[11px] text-gray-500">
                        Mulai: <span className="font-medium">{k.shiftStart}</span>
                      </span>
                      <span className="text-[11px] text-gray-500">
                        Txn: <span className="font-medium">{k.txnCount}</span>
                      </span>
                      <span className="text-[11px] text-gray-500">
                        Omzet: <span className="font-medium">{fmtRp(k.omzet)}</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
