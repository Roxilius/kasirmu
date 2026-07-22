"use client";

import {
  CheckCircle2,
  CreditCard,
  Landmark,
  Loader2,
  QrCode,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { MIDTRANS_POLL_INTERVAL_MS } from "@kasirmu/constants";
import type { MidtransChargeResult } from "@kasirmu/types";
import { BRAND, BRAND_LIGHT, ERR, INFO, INFO_BG } from "@/shared/lib/theme";
import {
  chargeSubscriptionAction,
  connectAutoRenewalAction,
  getMidtransClientInfoAction,
  pollSubscriptionStatusAction,
} from "../actions";
import type {
  MidtransClientInfo,
  PaymentMethodOption,
  SubscriptionChargeInput,
  SubscriptionPaymentMethod,
} from "../types";
import { getCardToken } from "../lib/midtrans-client";

const rp = (n: number) => "Rp " + n.toLocaleString("id-ID");

/** Maksud modal: bayar (upgrade/invoice) atau hubungkan akun auto-renewal. */
export type CheckoutIntent =
  | {
      kind: "charge";
      purpose: "upgrade" | "invoice";
      title: string;
      amount: number;
      pkg?: string;
      invoiceId?: string;
    }
  | { kind: "binding"; method: "card" | "ewallet"; title: string };

const METHOD_ICON: Record<SubscriptionPaymentMethod, LucideIcon> = {
  card: CreditCard,
  qris: QrCode,
  bank_transfer: Landmark,
  ewallet: Wallet,
};

type Phase = "select" | "card-form" | "processing" | "instruction" | "success" | "failed";

interface Props {
  intent: CheckoutIntent;
  allowedMethods: PaymentMethodOption[];
  onClose: () => void;
  /** Dipanggil saat sukses (refresh data layar). */
  onDone: () => void;
}

export function MidtransCheckoutModal({ intent, allowedMethods, onClose, onDone }: Props) {
  const isBinding = intent.kind === "binding";
  const [phase, setPhase] = useState<Phase>(
    isBinding ? (intent.method === "card" ? "card-form" : "processing") : "select",
  );
  const [charge, setCharge] = useState<MidtransChargeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Form kartu
  const [cardNumber, setCardNumber] = useState("");
  const [exp, setExp] = useState("");
  const [cvv, setCvv] = useState("");

  const clientInfoRef = useRef<MidtransClientInfo | null>(null);

  // ── Binding e-wallet: langsung hubungkan (account-linking; mock = sukses) ──
  const runBindingEwallet = useCallback(async () => {
    setBusy(true);
    try {
      await connectAutoRenewalAction("ewallet");
      setPhase("success");
      setTimeout(onDone, 1200);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menghubungkan akun.");
      setPhase("failed");
    } finally {
      setBusy(false);
    }
  }, [onDone]);

  useEffect(() => {
    if (isBinding && intent.method === "ewallet") void runBindingEwallet();
  }, [isBinding, intent, runBindingEwallet]);

  // ── Charge (upgrade/invoice) ──
  // FE kirim `method`; server/BE memetakan ke payment_type Midtrans & menentukan bank VA.
  async function startCharge(method: SubscriptionPaymentMethod, opts?: { cardTokenId?: string }) {
    if (intent.kind !== "charge") return;
    setBusy(true);
    setPhase("processing");
    setError(null);
    try {
      const input: SubscriptionChargeInput = {
        purpose: intent.purpose,
        method,
        pkg: intent.pkg as SubscriptionChargeInput["pkg"],
        invoiceId: intent.invoiceId,
        cardTokenId: opts?.cardTokenId,
      };
      const result = await chargeSubscriptionAction(input);
      setCharge(result);
      if (result.status === "paid") {
        setPhase("success");
        setTimeout(onDone, 1200);
      } else if (result.status === "failed") {
        setError("Pembayaran gagal.");
        setPhase("failed");
      } else {
        setPhase("instruction");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memulai pembayaran.");
      setPhase("failed");
    } finally {
      setBusy(false);
    }
  }

  // ── Submit kartu (charge atau binding) → tokenisasi client-side ──
  async function submitCard() {
    setBusy(true);
    setError(null);
    try {
      if (!clientInfoRef.current) clientInfoRef.current = await getMidtransClientInfoAction();
      const [mm, yy] = exp.split("/").map((s) => s.trim());
      const token = await getCardToken(
        { cardNumber, expMonth: mm ?? "", expYear: yy ? `20${yy}`.slice(-4) : "", cvv },
        clientInfoRef.current.clientKey,
        clientInfoRef.current.apiBaseUrl,
        // Fallback token simulasi hanya bila server (mock BFF) mengizinkan; BE asli → error.
        { allowMockFallback: clientInfoRef.current.allowMockFallback === true },
      );
      if (isBinding) {
        await connectAutoRenewalAction("card");
        setPhase("success");
        setTimeout(onDone, 1200);
      } else {
        await startCharge("card", { cardTokenId: token });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tokenisasi kartu gagal.");
      setPhase("failed");
    } finally {
      setBusy(false);
    }
  }

  // ── Polling status (phase instruction) — status sudah ternormalisasi ──
  useEffect(() => {
    if (phase !== "instruction" || !charge) return;
    let active = true;
    const tick = async () => {
      try {
        const status = await pollSubscriptionStatusAction(charge.orderId);
        if (!active) return;
        if (status === "paid") {
          setPhase("success");
          setTimeout(onDone, 1200);
        } else if (status === "failed") {
          setError("Pembayaran gagal atau kedaluwarsa.");
          setPhase("failed");
        }
      } catch {
        /* abaikan; coba lagi tick berikutnya */
      }
    };
    const id = setInterval(tick, MIDTRANS_POLL_INTERVAL_MS);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [phase, charge, onDone]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <h3 className="text-[15px] font-semibold text-gray-900">{intent.title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5">
          {intent.kind === "charge" && (
            <div className="mb-4 rounded-lg p-3 text-center" style={{ background: BRAND_LIGHT }}>
              <p className="text-[11px] text-gray-500">Total Pembayaran</p>
              <p className="text-[24px] font-bold" style={{ color: BRAND }}>
                {rp(intent.amount)}
              </p>
            </div>
          )}

          {/* ── Pilih metode (dari allowedMethods server) ── */}
          {phase === "select" && (
            <div className="space-y-2">
              <p className="text-[12px] text-gray-500 mb-1">Pilih metode pembayaran</p>
              {allowedMethods.map((m) => {
                const Icon = METHOD_ICON[m.method] ?? Wallet;
                return (
                  <button
                    key={m.method}
                    type="button"
                    onClick={() => {
                      if (m.method === "card") setPhase("card-form");
                      else void startCharge(m.method);
                    }}
                    className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 text-left"
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: BRAND_LIGHT }}
                    >
                      <Icon size={16} style={{ color: BRAND }} />
                    </div>
                    <span className="text-[13px] font-medium text-gray-800">{m.label}</span>
                  </button>
                );
              })}
              {allowedMethods.length === 0 && (
                <p className="text-[12px] text-gray-400">
                  Belum ada metode pembayaran yang diaktifkan admin.
                </p>
              )}
            </div>
          )}

          {/* ── Form kartu ── */}
          {phase === "card-form" && (
            <div className="space-y-3">
              <div>
                <label className="text-[12px] text-gray-500">Nomor Kartu</label>
                <input
                  inputMode="numeric"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/[^\d ]/g, ""))}
                  placeholder="4811 1111 1111 1114"
                  className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-gray-400"
                />
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-[12px] text-gray-500">Kedaluwarsa (MM/YY)</label>
                  <input
                    inputMode="numeric"
                    value={exp}
                    onChange={(e) => setExp(e.target.value.replace(/[^\d/]/g, ""))}
                    placeholder="01/27"
                    className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-gray-400"
                  />
                </div>
                <div className="w-24">
                  <label className="text-[12px] text-gray-500">CVV</label>
                  <input
                    inputMode="numeric"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
                    placeholder="123"
                    maxLength={4}
                    className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-gray-400"
                  />
                </div>
              </div>
              <div
                className="flex items-start gap-2 px-3 py-2 rounded-lg text-[11px]"
                style={{ background: INFO_BG, color: INFO }}
              >
                Data kartu di-tokenisasi langsung ke Midtrans (clientKey). KasirMu tak menyimpan
                nomor kartu.
              </div>
              <button
                type="button"
                disabled={busy || !cardNumber || !exp || !cvv}
                onClick={submitCard}
                className="w-full py-2.5 text-[13px] font-medium text-white rounded-lg disabled:opacity-60 flex items-center justify-center gap-1.5"
                style={{ background: BRAND }}
              >
                {busy && <Loader2 size={14} className="animate-spin" />}
                {isBinding ? "Hubungkan Kartu" : "Bayar Sekarang"}
              </button>
            </div>
          )}

          {/* ── Processing ── */}
          {phase === "processing" && (
            <div className="py-10 flex flex-col items-center gap-3">
              <Loader2 size={28} className="animate-spin" style={{ color: BRAND }} />
              <p className="text-[13px] text-gray-500">Memproses pembayaran…</p>
            </div>
          )}

          {/* ── Instruksi bayar — render by-shape (VA / QR / 3DS) + polling ── */}
          {phase === "instruction" && charge && (
            <div className="space-y-3">
              {charge.redirectUrl3ds ? (
                <iframe
                  title="Otentikasi 3DS"
                  src={charge.redirectUrl3ds}
                  style={{ height: 420 }}
                  className="w-full rounded-lg border border-gray-200"
                />
              ) : charge.vaNumber ? (
                <div className="text-center">
                  <p className="text-[12px] text-gray-500">
                    Nomor Virtual Account {charge.vaBank?.toUpperCase()}
                  </p>
                  <p className="text-[22px] font-bold tracking-wide text-gray-900 my-1 font-mono">
                    {charge.vaNumber}
                  </p>
                  <p className="text-[12px] text-gray-500">
                    Transfer tepat sejumlah <strong>{rp(charge.grossAmount)}</strong>
                  </p>
                </div>
              ) : charge.qrImageUrl ? (
                <div className="flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={charge.qrImageUrl}
                    alt="QR pembayaran"
                    className="w-56 h-56 object-contain"
                  />
                  <p className="text-[12px] text-gray-500 mt-2">
                    Scan QR untuk membayar {rp(charge.grossAmount)}
                  </p>
                  {charge.deeplinkUrl && (
                    <a
                      href={charge.deeplinkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 text-[12px] font-medium underline"
                      style={{ color: BRAND }}
                    >
                      Buka aplikasi e-wallet
                    </a>
                  )}
                </div>
              ) : null}
              <div className="flex items-center justify-center gap-2 text-[12px] text-gray-400">
                <Loader2 size={13} className="animate-spin" /> Menunggu pembayaran…
              </div>
            </div>
          )}

          {/* ── Sukses ── */}
          {phase === "success" && (
            <div className="py-10 flex flex-col items-center gap-3">
              <CheckCircle2 size={40} style={{ color: BRAND }} />
              <p className="text-[14px] font-medium text-gray-800">
                {isBinding ? "Akun berhasil dihubungkan" : "Pembayaran berhasil"}
              </p>
            </div>
          )}

          {/* ── Gagal ── */}
          {phase === "failed" && (
            <div className="py-8 flex flex-col items-center gap-3 text-center">
              <XCircle size={40} style={{ color: ERR }} />
              <p className="text-[13px] text-gray-600">{error ?? "Terjadi kesalahan."}</p>
              <button
                type="button"
                onClick={onClose}
                className="text-[12px] font-medium px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Tutup
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
