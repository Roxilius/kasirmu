import { CheckCircle2, Clock, Power, RefreshCcw, RefreshCw, XCircle } from "lucide-react";
import { PaketBadge } from "@/features/admin/shared/components/badges";
import { COLORS, BRAND, BRAND_DARK, ERR } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import type { Owner, PaketName, PaymentStatus, Subscription } from "@kasirmu/types";

export function OwnerSubscriptionCard({
  owner,
  subscription,
  busy,
  onSetStatus,
}: {
  owner: Owner;
  subscription: Subscription | null;
  busy: boolean;
  onSetStatus: (status: "active" | "suspended") => void;
}) {
  const suspended = owner.status === "suspended";
  const mrr = subscription?.mrr ?? owner.mrr;

  const renewal = subscription?.nextBilling ?? "—";
  const pembayaran = subscription
    ? subscription.autoRenew
      ? "Auto-renew aktif"
      : "Pembayaran manual"
    : "—";
  const gateway = subscription?.paymentMethod ?? "—";
  const totalPaid = subscription?.totalPaid ?? 0;

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
      <div className="text-[15px] font-semibold text-gray-900">Subscription</div>
      <div className="text-[12.5px] text-gray-500 mt-0.5">Detail paket aktif</div>

      <div className="flex flex-col items-center text-center my-5">
        <PaketBadge paket={owner.paket} />
        <div className="text-[28px] font-semibold text-gray-900 mt-3 leading-none">
          {mrr ? fmtRp(mrr) : "Rp 0"}
        </div>
        <div className="text-[12px] text-gray-400 mt-1.5">
          {subscription?.cycle === "yearly" ? "per tahun" : "per bulan"}
        </div>
      </div>

      <div className="space-y-2.5 text-[12.5px] border-t border-gray-100 pt-4">
        <Row label="Renewal" value={renewal} />
        <Row label="Pembayaran" value={pembayaran} />
        <Row label="Gateway" value={gateway} />
        <Row label="Total dibayar" value={fmtRp(totalPaid)} />
      </div>

      <div className="mt-5 space-y-2">
        <button
          type="button"
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-[12.5px] font-medium text-white rounded-lg transition hover:opacity-90"
          style={{ background: BRAND }}
        >
          <RefreshCw size={14} />
          Force Renew
        </button>
        <button
          type="button"
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-[12.5px] font-medium text-gray-700 border border-gray-200 rounded-lg transition hover:bg-gray-50"
        >
          <RefreshCcw size={14} />
          Ubah Paket
        </button>
        <button
          type="button"
          onClick={() => onSetStatus(suspended ? "active" : "suspended")}
          disabled={busy}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-[12.5px] font-medium border rounded-lg transition disabled:opacity-60 hover:bg-gray-50"
          style={
            suspended
              ? { borderColor: COLORS.mint, color: BRAND_DARK }
              : { borderColor: COLORS.roseSoft, color: ERR }
          }
        >
          <Power size={14} />
          {suspended ? "Aktifkan Akun" : "Suspend Akun"}
        </button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900 text-right">{value}</span>
    </div>
  );
}

export interface PaymentRow {
  date: string;
  invoice?: string;
  paket: PaketName;
  amount: number;
  status: PaymentStatus;
}

export function OwnerPaymentHistory({ rows }: { rows: PaymentRow[] }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 flex items-start justify-between gap-3">
        <div>
          <div className="text-[15px] font-semibold text-gray-900">Riwayat Pembayaran</div>
          <div className="text-[12.5px] text-gray-500 mt-0.5">{rows.length} transaksi terakhir</div>
        </div>
        <button type="button" className="text-[12px] font-medium shrink-0" style={{ color: BRAND }}>
          Lihat semua
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-150">
          <thead className="bg-gray-50/70">
            <tr>
              <Th>Tanggal</Th>
              <Th>Invoice</Th>
              <Th>Paket</Th>
              <Th>Status</Th>
              <Th right>Jumlah</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={`${r.invoice ?? r.date}-${i}`}
                className="border-t border-gray-100 hover:bg-gray-50/50"
              >
                <td className="px-5 py-2.5 text-[12.5px] text-gray-900">{r.date}</td>
                <td className="px-5 py-2.5 text-[11.5px] text-gray-500 font-mono">
                  {r.invoice ?? "—"}
                </td>
                <td className="px-5 py-2.5">
                  <PaketBadge paket={r.paket} />
                </td>
                <td className="px-5 py-2.5">
                  <PaymentStatusBadge status={r.status} />
                </td>
                <td className="px-5 py-2.5 text-right text-[12.5px] text-gray-900 font-medium">
                  {r.amount ? fmtRp(r.amount) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  if (status === "paid") {
    return (
      <span
        className="inline-flex items-center gap-1 text-[11.5px] font-medium"
        style={{ color: BRAND_DARK }}
      >
        <CheckCircle2 size={12} />
        Paid
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span
        className="inline-flex items-center gap-1 text-[11.5px] font-medium"
        style={{ color: ERR }}
      >
        <XCircle size={12} />
        Failed
      </span>
    );
  }
  if (status === "pending") {
    return (
      <span className="inline-flex items-center gap-1 text-[11.5px] text-gray-500">
        <Clock size={12} />
        Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11.5px] text-gray-500">
      <Clock size={12} />
      Expired
    </span>
  );
}

function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <th
      className={`text-[10.5px] font-medium text-gray-500 px-5 py-2.5 uppercase tracking-wider ${
        right ? "text-right" : "text-left"
      }`}
    >
      {children}
    </th>
  );
}
