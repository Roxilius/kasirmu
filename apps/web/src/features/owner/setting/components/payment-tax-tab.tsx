"use client";

import { ChevronDown, ChevronUp, ImagePlus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { ppnDari } from "@kasirmu/calc";
import { COLORS, BRAND, BRAND_LIGHT } from "@/shared/lib/theme";
import { CurrencyInput } from "@/shared/ui/currency-input";
import type {
  BusinessSettings,
  PaymentMethodConfig,
  PaymentMethodTransferInfo,
} from "@kasirmu/types";
import type { TransactionMethod } from "@/features/owner/transaksi/types";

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
  accounts,
  onChange,
}: {
  accounts: PaymentMethodTransferInfo[];
  onChange: (accounts: PaymentMethodTransferInfo[]) => void;
}) {
  const inp =
    "w-full px-3 py-2 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:border-gray-400";

  function update(idx: number, patch: Partial<PaymentMethodTransferInfo>) {
    onChange(accounts.map((a, i) => (i === idx ? { ...a, ...patch } : a)));
  }
  function remove(idx: number) {
    onChange(accounts.filter((_, i) => i !== idx));
  }
  function add() {
    onChange([...accounts, { bankName: "", accountNumber: "", accountHolder: "" }]);
  }

  return (
    <div className="mt-3 pt-3 border-t border-gray-100 space-y-3">
      <p className="text-[12px] font-medium text-gray-700">Rekening Bank Tujuan</p>

      {accounts.length === 0 && (
        <p className="text-[12px] text-gray-400">
          Belum ada rekening. Tambahkan minimal satu rekening tujuan transfer.
        </p>
      )}

      {accounts.map((acc, idx) => (
        <div key={idx} className="p-3 rounded-lg border border-gray-100 bg-gray-50/50 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-gray-500">Rekening {idx + 1}</span>
            <button
              type="button"
              onClick={() => remove(idx)}
              className="flex items-center gap-1 px-2 py-1 text-[11px] text-red-500 rounded-md hover:bg-red-50 transition"
            >
              <Trash2 size={12} />
              Hapus
            </button>
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 mb-1">Nama Bank</label>
            <input
              value={acc.bankName ?? ""}
              onChange={(e) => update(idx, { bankName: e.target.value })}
              placeholder="cth. BCA, BNI, Mandiri"
              className={inp}
            />
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 mb-1">Nomor Rekening</label>
            <input
              value={acc.accountNumber ?? ""}
              onChange={(e) => update(idx, { accountNumber: e.target.value })}
              placeholder="cth. 1234567890"
              className={inp}
            />
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 mb-1">Atas Nama</label>
            <input
              value={acc.accountHolder ?? ""}
              onChange={(e) => update(idx, { accountHolder: e.target.value })}
              placeholder="cth. Budi Santoso"
              className={inp}
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition"
      >
        <Plus size={13} />
        Tambah Rekening
      </button>

      <p className="text-[11px] text-gray-400">
        Semua rekening di atas ditampilkan di layar kasir saat pelanggan memilih Transfer Bank.
      </p>
    </div>
  );
}

/** Metode selain tunai punya panel konfigurasi manual (QRIS gambar / rekening transfer). */
function hasConfig(m: PaymentMethodConfig): boolean {
  return m.method === "qris" || m.method === "transfer";
}

function getStatusHint(m: PaymentMethodConfig): string | null {
  if (m.method === "qris") {
    return m.qrisImageUrl ? "QR Code sudah diunggah" : "Belum ada QR Code";
  }
  if (m.method === "transfer") {
    const accounts = (m.transferAccounts ?? []).filter((a) => a.bankName && a.accountNumber);
    if (accounts.length === 0) return "Belum ada rekening";
    const first = accounts[0]!;
    const extra = accounts.length > 1 ? ` +${accounts.length - 1} lainnya` : "";
    return `${first.bankName} — ${first.accountNumber}${extra}`;
  }
  return null;
}

export function PaymentTaxTab({
  business,
  paymentMethods,
  onSavePayment,
  onSaveBusiness,
}: {
  business: BusinessSettings;
  paymentMethods: PaymentMethodConfig[];
  onSavePayment: (methods: PaymentMethodConfig[]) => Promise<void>;
  onSaveBusiness: (patch: Partial<BusinessSettings>) => Promise<void>;
}) {
  const [methods, setMethods] = useState<PaymentMethodConfig[]>(paymentMethods);
  const [expanded, setExpanded] = useState<TransactionMethod | null>(null);
  const [tax, setTax] = useState({
    ppnEnabled: business.ppnEnabled,
    ppnMode: business.ppnMode,
    ppnRate: business.ppnRate,
    ppnAmount: business.ppnAmount ?? 0,
    ppnIncluded: business.ppnIncluded,
  });

  const [savingPay, setSavingPay] = useState(false);
  const [savingTax, setSavingTax] = useState(false);
  const [savedPay, setSavedPay] = useState(false);
  const [savedTax, setSavedTax] = useState(false);

  function updateMethod(method: TransactionMethod, patch: Partial<PaymentMethodConfig>) {
    setMethods((prev) => prev.map((m) => (m.method === method ? { ...m, ...patch } : m)));
  }

  function toggleMethod(method: TransactionMethod, enabled: boolean) {
    updateMethod(method, { isEnabled: enabled });
    const target = methods.find((m) => m.method === method);
    if (!target) return;
    if (enabled && hasConfig(target)) setExpanded(method);
    if (!enabled && expanded === method) setExpanded(null);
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

  const inp =
    "px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400";

  return (
    <div className="max-w-lg space-y-8">
      {/* ── Metode Pembayaran ── */}
      <section>
        <h2 className="text-[14px] font-medium text-gray-900 mb-1">Metode Pembayaran</h2>
        <p className="text-[12px] text-gray-400 mb-4">
          Aktifkan metode yang tersedia di outlet Anda. Semua pembayaran dikonfirmasi manual oleh
          kasir.
        </p>

        <div className="space-y-2">
          {methods.map((m) => {
            const isExpanded = expanded === m.method;
            const configurable = hasConfig(m);
            const statusHint = getStatusHint(m);

            return (
              <div
                key={m.method}
                className="border rounded-xl bg-white overflow-hidden transition-all"
                style={{ borderColor: m.isEnabled ? COLORS.mint : COLORS.gray200 }}
              >
                {/* Header row */}
                <div className="flex items-center gap-3 p-3">
                  <Toggle checked={m.isEnabled} onChange={(v) => toggleMethod(m.method, v)} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-gray-800">{m.label}</p>
                    {statusHint && (
                      <p className="text-[11px] mt-0.5 truncate" style={{ color: COLORS.gray500 }}>
                        {statusHint}
                      </p>
                    )}
                  </div>
                  <span
                    className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                    style={
                      m.isEnabled
                        ? { background: BRAND_LIGHT, color: COLORS.brandDark }
                        : { background: COLORS.gray100, color: COLORS.gray500 }
                    }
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
                    {m.method === "qris" && (
                      <QrisConfig
                        imageUrl={m.qrisImageUrl}
                        onChange={(url) => updateMethod("qris", { qrisImageUrl: url })}
                      />
                    )}
                    {m.method === "transfer" && (
                      <TransferConfig
                        accounts={m.transferAccounts ?? []}
                        onChange={(accounts) =>
                          updateMethod("transfer", { transferAccounts: accounts })
                        }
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
            <Toggle
              checked={tax.ppnEnabled}
              onChange={(v) => setTax((t) => ({ ...t, ppnEnabled: v }))}
            />
          </div>

          {tax.ppnEnabled && (
            <>
              {/* Jenis PPN: persentase atau nominal tetap */}
              <div>
                <p className="text-[12px] font-medium text-gray-700 mb-2">Jenis PPN</p>
                <div className="inline-flex p-0.5 border border-gray-200 rounded-lg bg-gray-50">
                  {(
                    [
                      { value: "percentage", label: "Persentase (%)" },
                      { value: "fixed", label: "Nominal Tetap (Rp)" },
                    ] as const
                  ).map((opt) => {
                    const active = tax.ppnMode === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setTax((t) => ({ ...t, ppnMode: opt.value }))}
                        className="px-4 py-1.5 text-[12px] font-medium rounded-md transition"
                        style={
                          active
                            ? {
                                background: "white",
                                color: COLORS.brandDark,
                                boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                              }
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
                  <label className="block text-[12px] font-medium text-gray-700 mb-1">
                    Tarif PPN (%)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={100}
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
                  <label className="block text-[12px] font-medium text-gray-700 mb-1">
                    Nominal PPN (Rp)
                  </label>
                  <div className="flex items-center gap-2">
                    <CurrencyInput
                      value={tax.ppnAmount}
                      onChange={(v) => setTax((t) => ({ ...t, ppnAmount: v }))}
                      className={`${inp} w-40`}
                    />
                    <span className="text-[13px] text-gray-500">/ transaksi</span>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Nominal tetap ditambahkan/dipecah per transaksi.
                  </p>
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
              <div
                className="p-3 rounded-lg text-[12px]"
                style={{ background: BRAND_LIGHT, color: COLORS.brandDark }}
              >
                {(() => {
                  const base = 100_000;
                  const ppn =
                    tax.ppnMode === "fixed"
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
