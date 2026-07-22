"use client";

import {
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  Landmark,
  QrCode,
  Save,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { COLORS, BRAND, BRAND_LIGHT, ERR, ERR_BG } from "@/shared/lib/theme";
import { savePaymentConfigAction } from "../actions";
import type { ConfigScreenView } from "../api/views";
import type { PaymentConfig, PaymentMethodOption, SubscriptionPaymentMethod } from "@kasirmu/types";

const METHOD_ICON: Record<SubscriptionPaymentMethod, LucideIcon> = {
  bank_transfer: Landmark,
  qris: QrCode,
  ewallet: Wallet,
  card: CreditCard,
};

const inp =
  "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";
const lbl = "block text-[12px] font-medium text-gray-700 mb-1";

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className="relative shrink-0"
    >
      <div
        className="w-9 h-5 rounded-full transition"
        style={{ background: on ? BRAND : COLORS.gray200 }}
      />
      <div
        className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
        style={{ transform: on ? "translateX(17px)" : "translateX(1px)" }}
      />
    </button>
  );
}

export function ConfigView({ initialData }: { initialData: ConfigScreenView }) {
  const [methods, setMethods] = useState<PaymentMethodOption[]>(initialData.payment.methods);
  const [midtrans, setMidtrans] = useState<PaymentConfig["midtrans"]>(initialData.payment.midtrans);
  const [showServerKey, setShowServerKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleMethod = (m: SubscriptionPaymentMethod) => {
    setMethods((prev) => prev.map((x) => (x.method === m ? { ...x, enabled: !x.enabled } : x)));
    setSaved(false);
  };
  const patchMidtrans = (patch: Partial<PaymentConfig["midtrans"]>) => {
    setMidtrans((prev) => ({ ...prev, ...patch }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await savePaymentConfigAction({
        methods,
        midtrans: {
          enabled: midtrans.enabled,
          environment: midtrans.environment,
          serverKey: midtrans.serverKey, // kosong = tak diubah (write-only)
          clientKey: midtrans.clientKey,
          merchantId: midtrans.merchantId,
        },
      });
      setMidtrans((prev) => ({
        ...prev,
        serverKey: "",
        serverKeySet: prev.serverKeySet || prev.serverKey.length > 0,
      }));
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Gagal menyimpan konfigurasi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-[22px] font-medium text-gray-900">Global Config</h1>
        <p className="text-[13px] text-gray-500">
          Atur metode pembayaran langganan yang diizinkan + kredensial payment gateway (Midtrans).
          Semua pembayaran owner diproses lewat Midtrans agar terverifikasi otomatis &amp; paket
          auto-aktif.
        </p>
      </div>

      <div className="max-w-2xl space-y-8">
        {/* ── Metode pembayaran langganan ── */}
        <section>
          <h2 className="text-[14px] font-medium text-gray-900 mb-1">
            Metode Pembayaran Langganan
          </h2>
          <p className="text-[12px] text-gray-500 mb-3">
            Metode aktif ditawarkan ke owner (channel di Midtrans) saat membayar / mengaktifkan
            auto-renewal.
          </p>
          <div className="border border-gray-200 rounded-xl divide-y divide-gray-100">
            {methods.map((m) => {
              const Icon = METHOD_ICON[m.method];
              return (
                <div key={m.method} className="flex items-center gap-3 px-4 py-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: m.enabled ? BRAND_LIGHT : COLORS.gray100 }}
                  >
                    <Icon size={16} style={{ color: m.enabled ? BRAND : COLORS.gray400 }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-gray-800">{m.label}</p>
                    <p className="text-[11px] text-gray-400">{m.enabled ? "Aktif" : "Nonaktif"}</p>
                  </div>
                  <Toggle on={m.enabled} onClick={() => toggleMethod(m.method)} />
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Payment gateway: Midtrans ── */}
        <section>
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-[14px] font-medium text-gray-900">Payment Gateway — Midtrans</h2>
            <Toggle
              on={midtrans.enabled}
              onClick={() => patchMidtrans({ enabled: !midtrans.enabled })}
            />
          </div>
          <p className="text-[12px] text-gray-500 mb-3">
            Kredensial diproses &amp; disimpan backend. Integrasi Snap/charge/webhook dijalankan
            server-side, bukan dari browser.
          </p>

          <div
            className="border border-gray-200 rounded-xl p-4 space-y-3"
            style={midtrans.enabled ? undefined : { opacity: 0.6 }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={lbl}>Environment</label>
                <SearchableSelect
                  className="w-full"
                  value={midtrans.environment}
                  onChange={(v) =>
                    patchMidtrans({ environment: v as PaymentConfig["midtrans"]["environment"] })
                  }
                  options={[
                    { value: "sandbox", label: "Sandbox" },
                    { value: "production", label: "Production" },
                  ]}
                />
              </div>
              <div>
                <label className={lbl}>Merchant ID</label>
                <input
                  className={inp}
                  placeholder="cth. G123456789"
                  value={midtrans.merchantId}
                  onChange={(e) => patchMidtrans({ merchantId: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className={lbl}>Client Key</label>
              <input
                className={`${inp} font-mono`}
                placeholder="SB-Mid-client-xxxxxxxx"
                value={midtrans.clientKey}
                onChange={(e) => patchMidtrans({ clientKey: e.target.value })}
              />
            </div>
            <div>
              <label className={lbl}>
                Server Key
                {midtrans.serverKeySet && (
                  <span className="ml-2 text-[11px] font-normal" style={{ color: BRAND }}>
                    ● tersimpan
                  </span>
                )}
              </label>
              <div className="relative">
                <input
                  type={showServerKey ? "text" : "password"}
                  className={`${inp} font-mono pr-10`}
                  autoComplete="off"
                  placeholder={
                    midtrans.serverKeySet ? "Kosongkan jika tidak diubah" : "SB-Mid-server-xxxxxxxx"
                  }
                  value={midtrans.serverKey}
                  onChange={(e) => patchMidtrans({ serverKey: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowServerKey((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showServerKey ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <p className="text-[11px] text-gray-400 mt-1">
                Server key bersifat write-only — tidak pernah ditampilkan kembali.
              </p>
            </div>
          </div>
        </section>

        {error && (
          <div
            className="px-4 py-3 rounded-lg text-[13px]"
            style={{ background: ERR_BG, color: ERR }}
          >
            {error}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
            style={{ background: BRAND }}
          >
            <Save size={14} /> {saving ? "Menyimpan..." : "Simpan Konfigurasi"}
          </button>
          {saved && (
            <span className="flex items-center gap-1.5 text-[12px]" style={{ color: BRAND }}>
              <CheckCircle2 size={14} /> Tersimpan
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
