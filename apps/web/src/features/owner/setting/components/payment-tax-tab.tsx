"use client";

import { AlertCircle, ChevronDown, ChevronUp, Eye, EyeOff, ImagePlus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { ppnDari } from "@kasirmu/calc";
import { COLORS, BRAND, BRAND_LIGHT } from "@/shared/lib/theme";
import { CurrencyInput } from "@/shared/ui/currency-input";
import type { BusinessSettings, MidtransVaBank, PaymentMethodConfig } from "@kasirmu/types";
import type { MidtransConfig } from "../types";
import type { TransactionMethod } from "@/features/owner/transaksi/types";

const VA_BANK_OPTIONS: { value: MidtransVaBank; label: string }[] = [
  { value: "bca",     label: "BCA"     },
  { value: "bni",     label: "BNI"     },
  { value: "bri",     label: "BRI"     },
  { value: "mandiri", label: "Mandiri" },
  { value: "permata", label: "Permata" },
];

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-10 h-6 rounded-full transition-colors shrink-0 relative"
      style={{ background: checked ? BRAND : COLORS.gray300 }}
    >
      <span
        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform"
        style={{ left: checked ? "calc(100% - 20px)" : "4px" }}
      />
    </button>
  );
}

function QrisConfig({
  imageUrl,
  onChange,
}: {
  imageUrl?: string;
  onChange: (url: string | undefined) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.readAsDataURL(file);
  }

  return (
    <div className="mt-3 pt-3 border-t border-gray-100">
      <p className="text-[12px] font-medium text-gray-700 mb-2">Gambar QR Code QRIS</p>
      {imageUrl ? (
        <div className="flex items-start gap-3">
          <Image
            src={imageUrl}
            alt="QR Code QRIS"
            width={128}
            height={128}
            className="object-contain border border-gray-200 rounded-lg bg-white p-1"
            unoptimized
          />
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition"
            >
              <ImagePlus size={13} />
              Ganti Gambar
            </button>
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] border border-red-100 rounded-lg text-red-500 hover:bg-red-50 transition"
            >
              <Trash2 size={13} />
              Hapus
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex flex-col items-center justify-center gap-2 w-full py-6 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 hover:border-gray-300 hover:bg-gray-50 transition"
        >
          <ImagePlus size={22} />
          <span className="text-[12px]">Klik untuk upload gambar QRIS</span>
          <span className="text-[11px] text-gray-300">PNG, JPG — maks. 2 MB</span>
        </button>
      )}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      <p className="text-[11px] text-gray-400 mt-2">
        Gambar ini akan ditampilkan di layar kasir saat pelanggan memilih metode QRIS.
      </p>
    </div>
  );
}

function TransferConfig({
  info,
  onChange,
}: {
  info: { bankName?: string; accountNumber?: string; accountHolder?: string };
  onChange: (info: { bankName?: string; accountNumber?: string; accountHolder?: string }) => void;
}) {
  const inp = "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400";
  return (
    <div className="mt-3 pt-3 border-t border-gray-100 space-y-3">
      <p className="text-[12px] font-medium text-gray-700">Informasi Rekening Bank</p>
      <div>
        <label className="block text-[11px] text-gray-500 mb-1">Nama Bank</label>
        <input
          value={info.bankName ?? ""}
          onChange={(e) => onChange({ ...info, bankName: e.target.value })}
          placeholder="cth. BCA, BNI, Mandiri"
          className={inp}
        />
      </div>
      <div>
        <label className="block text-[11px] text-gray-500 mb-1">Nomor Rekening</label>
        <input
          value={info.accountNumber ?? ""}
          onChange={(e) => onChange({ ...info, accountNumber: e.target.value })}
          placeholder="cth. 1234567890"
          className={inp}
        />
      </div>
      <div>
        <label className="block text-[11px] text-gray-500 mb-1">Atas Nama</label>
        <input
          value={info.accountHolder ?? ""}
          onChange={(e) => onChange({ ...info, accountHolder: e.target.value })}
          placeholder="cth. Budi Santoso"
          className={inp}
        />
      </div>
      <p className="text-[11px] text-gray-400">
        Informasi ini akan ditampilkan di layar kasir saat pelanggan memilih Transfer Bank.
      </p>
    </div>
  );
}

function VaBankPicker({
  selected,
  onChange,
}: {
  selected: MidtransVaBank[];
  onChange: (banks: MidtransVaBank[]) => void;
}) {
  function toggle(bank: MidtransVaBank) {
    if (selected.includes(bank)) {
      onChange(selected.filter((b) => b !== bank));
    } else {
      onChange([...selected, bank]);
    }
  }

  return (
    <div className="mt-3 pt-3 border-t border-gray-100">
      <p className="text-[12px] font-medium text-gray-700 mb-2">Pilih Bank Virtual Account</p>
      <div className="grid grid-cols-2 gap-2">
        {VA_BANK_OPTIONS.map((bank) => {
          const isSelected = selected.includes(bank.value);
          return (
            <label
              key={bank.value}
              className="flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition"
              style={{
                borderColor: isSelected ? BRAND : COLORS.gray200,
                background: isSelected ? BRAND_LIGHT : undefined,
              }}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggle(bank.value)}
                className="accent-primary"
              />
              <span className="text-[13px] font-medium text-gray-800">{bank.label}</span>
            </label>
          );
        })}
      </div>
      <p className="text-[11px] text-gray-400 mt-2">
        Pelanggan dapat memilih salah satu bank VA di atas saat checkout.
      </p>
    </div>
  );
}

function MidtransInfoCallout({ text }: { text: string }) {
  return (
    <div
      className="mt-3 pt-3 border-t border-gray-100 flex items-start gap-2 text-[12px] text-gray-600"
    >
      <AlertCircle size={14} className="mt-0.5 shrink-0" style={{ color: BRAND }} />
      <p className="leading-relaxed">{text}</p>
    </div>
  );
}

function ModeSegmented({
  mode,
  onChange,
}: {
  mode: "manual" | "midtrans";
  onChange: (mode: "manual" | "midtrans") => void;
}) {
  const opts: ("manual" | "midtrans")[] = ["manual", "midtrans"];
  const labels = { manual: "Manual", midtrans: "Via Midtrans" };
  return (
    <div className="mt-3 pt-3 border-t border-gray-100">
      <p className="text-[12px] font-medium text-gray-700 mb-2">Mode Pembayaran</p>
      <div className="inline-flex p-0.5 border border-gray-200 rounded-lg bg-gray-50">
        {opts.map((opt) => {
          const active = mode === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className="px-4 py-1.5 text-[12px] font-medium rounded-md transition"
              style={
                active
                  ? { background: "white", color: COLORS.brandDark, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }
                  : { color: COLORS.gray500 }
              }
            >
              {labels[opt]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function hasConfig(m: PaymentMethodConfig, midtransEnabled: boolean): boolean {
  if (m.method === "tunai") return false;
  if (m.mode === "midtrans") {
    // QRIS / kartu hanya info text — tetap punya panel
    return true;
  }
  // Manual mode
  if (m.method === "qris" || m.method === "transfer") return true;
  if (m.method === "kartu") return midtransEnabled; // hanya bisa diubah ke midtrans jika midtrans aktif
  return false;
}

function getStatusHint(m: PaymentMethodConfig, midtransEnv: "sandbox" | "production"): string | null {
  if (m.mode === "midtrans") {
    if (m.method === "qris")     return `Via Midtrans · ${midtransEnv === "sandbox" ? "Sandbox" : "Production"}`;
    if (m.method === "kartu")    return "Via Midtrans";
    if (m.method === "transfer") {
      const banks = m.midtransVaBanks ?? [];
      if (banks.length === 0) return "Belum ada VA bank dipilih";
      return banks.map((b) => b.toUpperCase()).join(", ") + " VA";
    }
  }
  // Manual
  if (m.method === "qris") {
    return m.qrisImageUrl ? "QR Code sudah diunggah" : "Belum ada QR Code";
  }
  if (m.method === "transfer") {
    if (m.transferInfo?.bankName && m.transferInfo?.accountNumber) {
      return `${m.transferInfo.bankName} — ${m.transferInfo.accountNumber}`;
    }
    return "Belum ada rekening";
  }
  return null;
}

export function PaymentTaxTab({
  business,
  paymentMethods,
  midtrans: initialMidtrans,
  onSavePayment,
  onSaveBusiness,
  onSaveMidtrans,
}: {
  business: BusinessSettings;
  paymentMethods: PaymentMethodConfig[];
  midtrans: MidtransConfig | null;
  onSavePayment: (methods: PaymentMethodConfig[]) => Promise<void>;
  onSaveBusiness: (patch: Partial<BusinessSettings>) => Promise<void>;
  onSaveMidtrans: (config: MidtransConfig) => Promise<void>;
}) {
  const [methods, setMethods]     = useState<PaymentMethodConfig[]>(paymentMethods);
  const [expanded, setExpanded]   = useState<TransactionMethod | null>(null);
  const [tax, setTax]             = useState({
    ppnEnabled: business.ppnEnabled,
    ppnMode: business.ppnMode,
    ppnRate: business.ppnRate,
    ppnAmount: business.ppnAmount ?? 0,
    ppnIncluded: business.ppnIncluded,
  });
  const [midtrans, setMidtrans]   = useState<MidtransConfig>(initialMidtrans || { enabled: false, environment: "sandbox", serverKey: "", clientKey: "", merchantId: "" });
  const [showServerKey, setShowServerKey] = useState(false);

  const [savingPay, setSavingPay] = useState(false);
  const [savingTax, setSavingTax] = useState(false);
  const [savingMid, setSavingMid] = useState(false);
  const [savedPay, setSavedPay]   = useState(false);
  const [savedTax, setSavedTax]   = useState(false);
  const [savedMid, setSavedMid]   = useState(false);
  const [midError, setMidError]   = useState<string | null>(null);

  // Reset methods yang mode=midtrans ke manual saat Midtrans global di-disable.
  const handleMidtransToggle = (enabled: boolean) => {
    setMidtrans((m) => ({ ...m, enabled }));
    if (!enabled) {
      setMethods((prev) =>
        prev.map((m) => (m.mode === "midtrans" ? { ...m, mode: "manual" } : m))
      );
    }
  };

  function updateMethod(method: TransactionMethod, patch: Partial<PaymentMethodConfig>) {
    setMethods((prev) => prev.map((m) => (m.method === method ? { ...m, ...patch } : m)));
  }

  function toggleMethod(method: TransactionMethod, enabled: boolean) {
    updateMethod(method, { isEnabled: enabled });
    const target = methods.find((m) => m.method === method);
    if (!target) return;
    const willHaveConfig = hasConfig({ ...target, isEnabled: enabled }, midtrans.enabled);
    if (enabled && willHaveConfig) setExpanded(method);
    if (!enabled && expanded === method) setExpanded(null);
  }

  function changeMode(method: TransactionMethod, mode: "manual" | "midtrans") {
    updateMethod(method, { mode });
  }

  const handleSavePayment = async () => {
    setSavingPay(true);
    try {
      await onSavePayment(methods);
      setSavedPay(true);
      setTimeout(() => setSavedPay(false), 2000);
    } finally {
      setSavingPay(false);
    }
  };

  const handleSaveBusiness = async () => {
    setSavingTax(true);
    try {
      await onSaveBusiness(tax);
      setSavedTax(true);
      setTimeout(() => setSavedTax(false), 2000);
    } finally {
      setSavingTax(false);
    }
  };

  const handleSaveMidtrans = async () => {
    if (midtrans.enabled && !midtrans.serverKey.trim()) {
      setMidError("Server Key wajib diisi");
      return;
    }
    if (midtrans.enabled && !midtrans.clientKey.trim()) {
      setMidError("Client Key wajib diisi");
      return;
    }
    setMidError(null);
    setSavingMid(true);
    try {
      await onSaveMidtrans(midtrans);
      setSavedMid(true);
      setTimeout(() => setSavedMid(false), 2000);
    } finally {
      setSavingMid(false);
    }
  };

  const inp = "px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";

  return (
    <div className="max-w-lg space-y-8">
      {/* ── Integrasi Midtrans ── */}
      <section>
        <h2 className="text-[14px] font-medium text-gray-900 mb-1">Integrasi Midtrans</h2>
        <p className="text-[12px] text-gray-400 mb-4">
          Aktifkan Midtrans untuk auto-konfirmasi pembayaran via webhook. Setelah aktif, tiap metode
          pembayaran dapat memilih mode Manual atau Via Midtrans.
        </p>

        <div
          className="border rounded-xl bg-white overflow-hidden"
          style={{ borderColor: midtrans.enabled ? COLORS.mint : COLORS.gray200 }}
        >
          <div className="flex items-center gap-3 p-3">
            <Toggle
              checked={midtrans.enabled}
              onChange={handleMidtransToggle}
            />
            <div className="flex-1">
              <p className="text-[13px] font-medium text-gray-800">Aktifkan Midtrans</p>
              <p className="text-[11px] text-gray-400">
                {midtrans.enabled
                  ? `Aktif · Environment ${midtrans.environment === "sandbox" ? "Sandbox" : "Production"}`
                  : "Pembayaran tetap diproses manual oleh kasir"}
              </p>
            </div>
            <span
              className="text-[10px] font-medium px-2 py-0.5 rounded-full"
              style={midtrans.enabled
                ? { background: BRAND_LIGHT, color: COLORS.brandDark }
                : { background: COLORS.gray100, color: COLORS.gray500 }}
            >
              {midtrans.enabled ? "Aktif" : "Nonaktif"}
            </span>
          </div>

          {midtrans.enabled && (
            <div className="px-4 pb-4 space-y-4">
              {/* Environment */}
              <div className="pt-3 border-t border-gray-100">
                <p className="text-[12px] font-medium text-gray-700 mb-2">Environment</p>
                <div className="inline-flex p-0.5 border border-gray-200 rounded-lg bg-gray-50">
                  {(["sandbox", "production"] as const).map((env) => {
                    const active = midtrans.environment === env;
                    return (
                      <button
                        key={env}
                        type="button"
                        onClick={() => setMidtrans((m) => ({ ...m, environment: env }))}
                        className="px-4 py-1.5 text-[12px] font-medium rounded-md transition capitalize"
                        style={
                          active
                            ? { background: "white", color: COLORS.brandDark, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }
                            : { color: COLORS.gray500 }
                        }
                      >
                        {env}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-gray-400 mt-1.5">
                  Gunakan Sandbox untuk testing. Pastikan Production digunakan saat sudah siap go-live.
                </p>
              </div>

              {/* Server Key */}
              <div>
                <label className="block text-[12px] font-medium text-gray-700 mb-1">Server Key</label>
                <div className="relative">
                  <input
                    type={showServerKey ? "text" : "password"}
                    value={midtrans.serverKey}
                    onChange={(e) => setMidtrans((m) => ({ ...m, serverKey: e.target.value }))}
                    placeholder="SB-Mid-server-xxxxxxxxxxxxxxxxxxxxxxxx"
                    className={`${inp} w-full pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowServerKey((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                    aria-label={showServerKey ? "Sembunyikan Server Key" : "Tampilkan Server Key"}
                  >
                    {showServerKey ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* Client Key */}
              <div>
                <label className="block text-[12px] font-medium text-gray-700 mb-1">Client Key</label>
                <input
                  type="text"
                  value={midtrans.clientKey}
                  onChange={(e) => setMidtrans((m) => ({ ...m, clientKey: e.target.value }))}
                  placeholder="SB-Mid-client-xxxxxxxxxxxxxxxxxxxxxxxx"
                  className={`${inp} w-full`}
                />
              </div>

              {/* Merchant ID (informasional; akun Midtrans owner — terpisah dari akun platform) */}
              <div>
                <label className="block text-[12px] font-medium text-gray-700 mb-1">Merchant ID</label>
                <input
                  type="text"
                  value={midtrans.merchantId}
                  onChange={(e) => setMidtrans((m) => ({ ...m, merchantId: e.target.value }))}
                  placeholder="cth. G123456789"
                  className={`${inp} w-full`}
                />
              </div>

              {/* Security callout */}
              <div
                className="flex items-start gap-2 p-3 rounded-lg text-[12px]"
                style={{ background: COLORS.orange50, color: COLORS.orange800 }}
              >
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <p className="leading-relaxed">
                  <strong>Server Key bersifat rahasia.</strong> Jangan bagikan ke siapapun. Key dapat dilihat
                  di dashboard Midtrans pada menu Settings &rarr; Access Keys.
                </p>
              </div>

              {midError && (
                <p className="text-[12px] text-red-600">{midError}</p>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleSaveMidtrans}
          disabled={savingMid}
          className="mt-4 flex items-center gap-2 px-5 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
          style={{ background: savedMid ? COLORS.green600 : BRAND }}
        >
          {savingMid ? "Menyimpan..." : savedMid ? "✓ Tersimpan" : "Simpan Konfigurasi Midtrans"}
        </button>
      </section>

      <div className="border-t border-gray-100" />

      {/* ── Metode Pembayaran ── */}
      <section>
        <h2 className="text-[14px] font-medium text-gray-900 mb-1">Metode Pembayaran</h2>
        <p className="text-[12px] text-gray-400 mb-4">
          Aktifkan metode yang tersedia di outlet Anda.
          {midtrans.enabled
            ? " Tiap metode dapat dikonfigurasi sebagai Manual atau Via Midtrans."
            : " Aktifkan Midtrans di atas untuk membuka opsi pembayaran otomatis."}
        </p>

        <div className="space-y-2">
          {methods.map((m) => {
            const isExpanded = expanded === m.method;
            const configurable = hasConfig(m, midtrans.enabled);
            const statusHint = getStatusHint(m, midtrans.environment);
            const showModeSelector = midtrans.enabled && m.method !== "tunai";

            return (
              <div
                key={m.method}
                className="border rounded-xl bg-white overflow-hidden transition-all"
                style={{ borderColor: m.isEnabled ? COLORS.mint : COLORS.gray200 }}
              >
                {/* Header row */}
                <div className="flex items-center gap-3 p-3">
                  <Toggle
                    checked={m.isEnabled}
                    onChange={(v) => toggleMethod(m.method, v)}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-gray-800">{m.label}</p>
                    {statusHint && (
                      <p
                        className="text-[11px] mt-0.5 truncate"
                        style={{ color: m.mode === "midtrans" ? COLORS.brandDark : COLORS.gray500 }}
                      >
                        {m.mode === "midtrans" && <span>via Midtrans · </span>}
                        {statusHint}
                      </p>
                    )}
                  </div>
                  {m.mode === "midtrans" && (
                    <span
                      className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                      style={{ background: BRAND_LIGHT, color: COLORS.brandDark }}
                    >
                      Midtrans
                    </span>
                  )}
                  <span
                    className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                    style={m.isEnabled
                      ? { background: BRAND_LIGHT, color: COLORS.brandDark }
                      : { background: COLORS.gray100, color: COLORS.gray500 }}
                  >
                    {m.isEnabled ? "Aktif" : "Nonaktif"}
                  </span>
                  {configurable && (
                    <button
                      type="button"
                      onClick={() => setExpanded(isExpanded ? null : m.method)}
                      className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 transition"
                      aria-label={isExpanded ? "Tutup konfigurasi" : "Buka konfigurasi"}
                    >
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  )}
                </div>

                {/* Config panel */}
                {configurable && isExpanded && (
                  <div className="px-4 pb-4">
                    {showModeSelector && (
                      <ModeSegmented
                        mode={m.mode}
                        onChange={(mode) => changeMode(m.method, mode)}
                      />
                    )}

                    {/* Manual configs */}
                    {m.mode === "manual" && m.method === "qris" && (
                      <QrisConfig
                        imageUrl={m.qrisImageUrl}
                        onChange={(url) => updateMethod("qris", { qrisImageUrl: url })}
                      />
                    )}
                    {m.mode === "manual" && m.method === "transfer" && (
                      <TransferConfig
                        info={m.transferInfo ?? {}}
                        onChange={(info) => updateMethod("transfer", { transferInfo: info })}
                      />
                    )}
                    {m.mode === "manual" && m.method === "kartu" && (
                      <MidtransInfoCallout text="Konfirmasi pembayaran kartu dilakukan manual oleh kasir setelah transaksi diproses di mesin EDC." />
                    )}

                    {/* Midtrans configs */}
                    {m.mode === "midtrans" && m.method === "qris" && (
                      <MidtransInfoCallout text="QR Code di-generate otomatis per transaksi oleh Midtrans. Pelanggan bisa bayar via GoPay, ShopeePay, OVO, dan QRIS lainnya." />
                    )}
                    {m.mode === "midtrans" && m.method === "kartu" && (
                      <MidtransInfoCallout text="Kartu kredit & debit diproses via Midtrans Payment Gateway. Pembayaran terkonfirmasi otomatis." />
                    )}
                    {m.mode === "midtrans" && m.method === "transfer" && (
                      <VaBankPicker
                        selected={m.midtransVaBanks ?? []}
                        onChange={(banks) => updateMethod("transfer", { midtransVaBanks: banks })}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleSavePayment}
          disabled={savingPay}
          className="mt-4 flex items-center gap-2 px-5 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
          style={{ background: savedPay ? COLORS.green600 : BRAND }}
        >
          {savingPay ? "Menyimpan..." : savedPay ? "✓ Tersimpan" : "Simpan Metode Pembayaran"}
        </button>
      </section>

      <div className="border-t border-gray-100" />

      {/* ── Pajak (PPN) ── */}
      <section>
        <h2 className="text-[14px] font-medium text-gray-900 mb-1">Pajak (PPN)</h2>
        <p className="text-[12px] text-gray-400 mb-4">
          PPN akan dihitung otomatis saat kasir melakukan transaksi berdasarkan setting ini.
        </p>

        <div className="space-y-4">
          {/* Toggle PPN */}
          <div
            className="flex items-center justify-between p-3 border rounded-xl bg-white"
            style={{ borderColor: tax.ppnEnabled ? COLORS.mint : COLORS.gray200 }}
          >
            <div>
              <p className="text-[13px] font-medium text-gray-800">Aktifkan PPN</p>
              <p className="text-[11px] text-gray-400">PPN diterapkan di setiap transaksi</p>
            </div>
            <Toggle checked={tax.ppnEnabled} onChange={(v) => setTax((t) => ({ ...t, ppnEnabled: v }))} />
          </div>

          {tax.ppnEnabled && (
            <>
              {/* Jenis PPN: persentase atau nominal tetap */}
              <div>
                <p className="text-[12px] font-medium text-gray-700 mb-2">Jenis PPN</p>
                <div className="inline-flex p-0.5 border border-gray-200 rounded-lg bg-gray-50">
                  {([
                    { value: "percentage", label: "Persentase (%)" },
                    { value: "fixed", label: "Nominal Tetap (Rp)" },
                  ] as const).map((opt) => {
                    const active = tax.ppnMode === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setTax((t) => ({ ...t, ppnMode: opt.value }))}
                        className="px-4 py-1.5 text-[12px] font-medium rounded-md transition"
                        style={
                          active
                            ? { background: "white", color: COLORS.brandDark, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }
                            : { color: COLORS.gray500 }
                        }
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nilai PPN — sesuai jenis */}
              {tax.ppnMode === "percentage" ? (
                <div>
                  <label className="block text-[12px] font-medium text-gray-700 mb-1">Tarif PPN (%)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number" min={1} max={100}
                      className={`${inp} w-24`}
                      value={tax.ppnRate}
                      onChange={(e) => setTax((t) => ({ ...t, ppnRate: Number(e.target.value) }))}
                    />
                    <span className="text-[13px] text-gray-500">%</span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5">PPN Indonesia saat ini: 11%</p>
                </div>
              ) : (
                <div>
                  <label className="block text-[12px] font-medium text-gray-700 mb-1">Nominal PPN (Rp)</label>
                  <div className="flex items-center gap-2">
                    <CurrencyInput
                      value={tax.ppnAmount}
                      onChange={(v) => setTax((t) => ({ ...t, ppnAmount: v }))}
                      className={`${inp} w-40`}
                    />
                    <span className="text-[13px] text-gray-500">/ transaksi</span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5">Nominal tetap ditambahkan/dipecah per transaksi.</p>
                </div>
              )}

              {/* Include / Exclude */}
              <div>
                <p className="text-[12px] font-medium text-gray-700 mb-2">Cara Penerapan</p>
                <div className="space-y-2">
                  {[
                    {
                      value: false,
                      label: "Ditambahkan di atas harga",
                      desc: "Harga produk belum termasuk PPN — PPN dihitung & ditambahkan saat checkout",
                    },
                    {
                      value: true,
                      label: "Sudah termasuk dalam harga (inclusive)",
                      desc: "Harga produk sudah termasuk PPN — PPN dipecah dari total untuk keperluan laporan",
                    },
                  ].map(({ value, label, desc }) => (
                    <label
                      key={String(value)}
                      className="flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition"
                      style={{
                        borderColor: tax.ppnIncluded === value ? COLORS.brand : COLORS.gray200,
                        background: tax.ppnIncluded === value ? COLORS.brandBg : undefined,
                      }}
                    >
                      <input
                        type="radio"
                        name="ppnIncluded"
                        checked={tax.ppnIncluded === value}
                        onChange={() => setTax((t) => ({ ...t, ppnIncluded: value }))}
                        className="mt-0.5 accent-primary"
                      />
                      <div>
                        <p className="text-[13px] font-medium text-gray-800">{label}</p>
                        <p className="text-[11px] text-gray-400">{desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div className="p-3 rounded-lg text-[12px]" style={{ background: BRAND_LIGHT, color: COLORS.brandDark }}>
                {(() => {
                  const base = 100_000;
                  const ppn = tax.ppnMode === "fixed"
                    ? tax.ppnAmount
                    : ppnDari(base, tax.ppnRate, tax.ppnIncluded);
                  const rp = (n: number) => "Rp " + n.toLocaleString("id-ID");
                  return (
                    <>
                      <strong>Contoh:</strong> Produk seharga {rp(base)}
                      {tax.ppnIncluded
                        ? ` → harga sudah termasuk PPN ≈ ${rp(ppn)}`
                        : ` → total bayar ${rp(base + ppn)} (PPN ${rp(ppn)})`}
                    </>
                  );
                })()}
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleSaveBusiness}
          disabled={savingTax}
          className="mt-4 flex items-center gap-2 px-5 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
          style={{ background: savedTax ? COLORS.green600 : BRAND }}
        >
          {savingTax ? "Menyimpan..." : savedTax ? "✓ Tersimpan" : "Simpan Pengaturan Pajak"}
        </button>
      </section>
    </div>
  );
}
