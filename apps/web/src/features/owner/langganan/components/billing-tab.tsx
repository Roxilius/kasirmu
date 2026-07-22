"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Info,
  Landmark,
  QrCode,
  RefreshCw,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import {
  COLORS,
  BRAND,
  BRAND_LIGHT,
  ERR,
  ERR_BG,
  INFO,
  INFO_BG,
  WARN_BG,
} from "@/shared/lib/theme";
import { downloadInvoicePdfAction } from "../actions";
import type { OwnerPackage } from "@/features/owner/outlet/types";
import type {
  BillingPreference,
  Invoice,
  InvoiceStatus,
  PaymentMethodOption,
  RenewalMode,
  SubscriptionPaymentMethod,
  SubscriptionPlan,
  SubscriptionStatus,
} from "../types";

/** Hanya kartu/e-wallet yang bisa di-tokenisasi gateway untuk auto-charge. */
function isAutoRenewEligible(m: PaymentMethodOption): boolean {
  return m.method === "card" || m.method === "ewallet";
}

/** Presentasi badge status langganan (turunan dari `status`, bukan hardcode "Aktif"). */
const SUB_STATUS_META: Record<SubscriptionStatus, { label: string; bg: string; color: string }> = {
  active: { label: "Aktif", bg: BRAND, color: "white" },
  past_due: { label: "Jatuh tempo", bg: ERR, color: "white" },
};

const STATUS_META: Record<
  InvoiceStatus,
  { label: string; icon: React.FC<{ size: number }>; bg: string; color: string }
> = {
  paid: { label: "Lunas", icon: CheckCircle2, bg: COLORS.brandLight, color: COLORS.brandDark },
  failed: { label: "Gagal", icon: AlertCircle, bg: ERR_BG, color: ERR },
  pending: { label: "Menunggu", icon: Clock, bg: WARN_BG, color: COLORS.goldFg2 },
};

const METHOD_ICON: Record<SubscriptionPaymentMethod, LucideIcon> = {
  bank_transfer: Landmark,
  qris: QrCode,
  ewallet: Wallet,
  card: CreditCard,
};

const rp = (n: number) => "Rp " + n.toLocaleString("id-ID");
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });

/** Unduh PDF invoice dari server (mock BFF sekarang; BE asli saat env diisi). */
async function downloadInvoicePdf(invoiceNo: string) {
  try {
    const { base64, contentType } = await downloadInvoicePdfAction(invoiceNo);
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${invoiceNo}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error("[invoice] unduh PDF gagal:", e);
  }
}

// ── Modal: pilih akun untuk dihubungkan ke auto-renewal ──
function ChooseAccountModal({
  methods,
  onChoose,
  onClose,
}: {
  methods: PaymentMethodOption[];
  onChoose: (m: PaymentMethodOption) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15px] font-medium text-gray-900">Pilih Akun Auto-Renewal</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
          >
            <X size={15} />
          </button>
        </div>
        <div className="space-y-2">
          {methods.map((m) => {
            const Icon = METHOD_ICON[m.method];
            return (
              <button
                key={m.method}
                type="button"
                onClick={() => onChoose(m)}
                className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 text-left"
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: BRAND_LIGHT }}
                >
                  <Icon size={16} style={{ color: BRAND }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-gray-800">{m.label}</p>
                  <p className="text-[11px] text-gray-400">Hubungkan untuk ditagih otomatis</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface BillingTabProps {
  activePackage: OwnerPackage;
  plans: SubscriptionPlan[];
  status: SubscriptionStatus;
  renewDate: string | null;
  invoices: Invoice[];
  allowedMethods: PaymentMethodOption[];
  billingPreference: BillingPreference;
  onSetRenewalMode: (mode: RenewalMode) => Promise<void>;
  /** Buka modal hubungkan akun auto-renewal (UI custom, tanpa redirect Snap). */
  onConnect: (method: SubscriptionPaymentMethod) => void;
  /** Buka modal bayar (invoice tertentu, atau periode berjalan bila kosong). */
  onPay: (invoiceId?: string) => void;
}

export function BillingTab({
  activePackage,
  plans,
  status,
  renewDate,
  invoices,
  allowedMethods,
  billingPreference,
  onSetRenewalMode,
  onConnect,
  onPay,
}: BillingTabProps) {
  const plan = plans.find((p) => p.id === activePackage);
  const statusMeta = SUB_STATUS_META[status];
  const { renewalMode, savedInstrument } = billingPreference;

  const [busy, setBusy] = useState(false);
  const [pickAuto, setPickAuto] = useState(false);

  const noMethods = allowedMethods.length === 0;
  const autoMethods = allowedMethods.filter(isAutoRenewEligible);
  const autoChargeFailed =
    renewalMode === "auto" && !!savedInstrument && invoices.some((i) => i.status === "failed");

  const switchMode = async (mode: RenewalMode) => {
    if (mode === renewalMode || busy) return;
    // Mode auto WAJIB punya akun terhubung dulu → buka pemilih akun; mode di-set setelah terhubung.
    if (mode === "auto" && !savedInstrument) {
      if (autoMethods.length > 0) setPickAuto(true);
      return;
    }
    setBusy(true);
    try {
      await onSetRenewalMode(mode);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      {/* ── Status Langganan ── */}
      <section>
        <h2 className="text-[14px] font-medium text-gray-900 mb-3">Status Langganan</h2>
        <div
          className="border rounded-xl p-4"
          style={{ borderColor: COLORS.mint, background: BRAND_LIGHT }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <p className="text-[16px] font-semibold text-gray-900">Paket {plan?.name ?? "—"}</p>
                <span
                  className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                  style={{ background: statusMeta.bg, color: statusMeta.color }}
                >
                  {statusMeta.label}
                </span>
              </div>
              <p className="text-[13px] text-gray-600">
                <span className="font-medium">{rp(plan?.price ?? 0)}</span>
                <span className="text-gray-400"> / bulan</span>
              </p>
              <p className="text-[12px] text-gray-500 mt-1">
                {renewalMode === "auto" ? "Ditagih otomatis pada " : "Jatuh tempo "}
                <strong>{renewDate ? fmtDate(renewDate) : "-"}</strong>
              </p>
            </div>
            <div className="shrink-0 text-right">
              <div
                className="flex items-center gap-1.5 text-[12px]"
                style={{ color: COLORS.brandDark }}
              >
                <RefreshCw size={11} />
                <span>{renewalMode === "auto" ? "Auto-renewal" : "Bayar manual"}</span>
              </div>
              {renewalMode === "auto" && savedInstrument && (
                <p className="text-[11px] text-gray-500 mt-1">{savedInstrument.label}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Metode Pembayaran Langganan ── */}
      <section>
        <h2 className="text-[14px] font-medium text-gray-900 mb-3">Pembayaran Langganan</h2>

        {noMethods ? (
          <div className="border border-dashed border-gray-200 rounded-xl p-4 text-[13px] text-gray-400">
            Belum ada metode pembayaran yang diaktifkan. Hubungi admin KasirMu.
          </div>
        ) : (
          <>
            <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit mb-4">
              {(
                [
                  ["auto", "Perpanjang otomatis"],
                  ["manual", "Bayar manual"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  disabled={busy}
                  onClick={() => switchMode(mode)}
                  className="px-3 py-1.5 text-[12px] font-medium rounded-md transition disabled:opacity-60"
                  style={
                    renewalMode === mode
                      ? {
                          background: "white",
                          color: COLORS.gray900,
                          boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
                        }
                      : { color: COLORS.gray500 }
                  }
                >
                  {label}
                </button>
              ))}
            </div>

            {renewalMode === "auto" ? (
              autoMethods.length === 0 ? (
                <div className="border border-dashed border-gray-200 rounded-xl p-4 text-[13px] text-gray-500">
                  Auto-renewal memerlukan <strong>kartu</strong> atau <strong>e-wallet</strong>.
                  Aktifkan salah satunya di admin, atau gunakan &ldquo;Bayar manual&rdquo;.
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-xl bg-white">
                    <div className="flex-1">
                      {savedInstrument ? (
                        <>
                          <p className="text-[13px] font-medium text-gray-800">
                            {savedInstrument.label}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            Akun terhubung — ditagih otomatis tiap periode.
                          </p>
                        </>
                      ) : (
                        <p className="text-[13px] text-gray-500">
                          Belum ada akun terhubung untuk auto-renewal.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setPickAuto(true)}
                      className="text-[12px] font-medium px-3 py-1.5 border border-gray-200 rounded-md hover:bg-gray-50"
                      style={{ color: BRAND }}
                    >
                      {savedInstrument ? "Ganti" : "Hubungkan Akun"}
                    </button>
                  </div>

                  {autoChargeFailed && (
                    <div
                      className="flex items-start gap-2 mt-2 px-3 py-2.5 rounded-lg text-[12px] border"
                      style={{ background: ERR_BG, borderColor: COLORS.red300, color: ERR }}
                    >
                      <AlertCircle size={14} className="shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-medium">Penagihan otomatis gagal</p>
                        <p className="text-[11px] mt-0.5" style={{ color: COLORS.roseDark }}>
                          Setelah beberapa percobaan ulang, tagihan ditandai gagal. Perbarui akun,
                          atau bayar tagihan tertunda secara manual di Riwayat Tagihan.
                        </p>
                        <button
                          type="button"
                          onClick={() => setPickAuto(true)}
                          className="mt-1.5 text-[11px] font-medium underline"
                        >
                          Perbarui Akun
                        </button>
                      </div>
                    </div>
                  )}

                  <div
                    className="flex items-start gap-2 mt-2 px-3 py-2 rounded-lg text-[11px]"
                    style={{ background: INFO_BG, color: INFO }}
                  >
                    <Info size={13} className="shrink-0 mt-0.5" />
                    <span>
                      Akun dihubungkan & disetujui sekali; KasirMu menagih otomatis tiap periode
                      lewat gateway. Anda tak perlu akun gateway, dan nomor kartu tak disimpan
                      KasirMu.
                    </span>
                  </div>
                </>
              )
            ) : (
              <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-xl bg-white">
                <div className="flex-1">
                  <p className="text-[13px] font-medium text-gray-800">Bayar tiap periode</p>
                  <p className="text-[11px] text-gray-400">
                    Bayar lewat gateway (VA/QRIS/e-wallet/kartu) — terverifikasi otomatis, paket
                    langsung aktif.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy || noMethods}
                  onClick={() => onPay()}
                  className="text-[12px] font-medium px-4 py-2 rounded-lg text-white disabled:opacity-60"
                  style={{ background: BRAND }}
                >
                  Bayar Sekarang
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* ── Riwayat Tagihan ── */}
      <section>
        <h2 className="text-[14px] font-medium text-gray-900 mb-3">Riwayat Tagihan</h2>

        {invoices.some((i) => i.status === "failed") && (
          <div
            className="flex items-start gap-3 px-4 py-3 rounded-lg mb-4 border"
            style={{ background: ERR_BG, borderColor: COLORS.red300 }}
          >
            <AlertCircle size={15} style={{ color: ERR }} className="shrink-0 mt-0.5" />
            <div>
              <p className="text-[13px] font-medium" style={{ color: ERR }}>
                Ada tagihan yang gagal dibayar
              </p>
              <p className="text-[12px] mt-0.5" style={{ color: COLORS.roseDark }}>
                Klik &ldquo;Bayar&rdquo; untuk menyelesaikan pembayaran lewat gateway.
              </p>
            </div>
          </div>
        )}

        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-4 py-3 text-gray-500 font-medium">No. Invoice</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Periode</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium hidden sm:table-cell">
                  Tanggal Bayar
                </th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">Jumlah</th>
                <th className="text-center px-4 py-3 text-gray-500 font-medium">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => {
                const meta = STATUS_META[inv.status];
                const Icon = meta.icon;
                return (
                  <tr key={inv.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-mono text-gray-500 text-[11px]">
                      {inv.invoiceNo}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{inv.period}</td>
                    <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">
                      {inv.paidAt ? fmtDate(inv.paidAt) : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">
                      {rp(inv.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap"
                        style={{ background: meta.bg, color: meta.color }}
                      >
                        <Icon size={9} />
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {inv.status === "paid" && (
                        <button
                          type="button"
                          onClick={() => void downloadInvoicePdf(inv.invoiceNo)}
                          className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-gray-700 ml-auto"
                        >
                          <Download size={11} /> PDF
                        </button>
                      )}
                      {inv.status === "failed" && (
                        <button
                          type="button"
                          disabled={busy || noMethods}
                          onClick={() => onPay(inv.id)}
                          className="flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-md border ml-auto disabled:opacity-60"
                          style={{ borderColor: COLORS.red300, color: ERR, background: ERR_BG }}
                        >
                          <RefreshCw size={10} /> Bayar
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-gray-400 mt-3">
          Untuk dispute atau refund, hubungi{" "}
          <span className="underline cursor-pointer">support@kasirmu.id</span>
        </p>
      </section>

      {pickAuto && (
        <ChooseAccountModal
          methods={autoMethods}
          onChoose={(m) => {
            setPickAuto(false);
            onConnect(m.method);
          }}
          onClose={() => setPickAuto(false)}
        />
      )}
    </div>
  );
}
