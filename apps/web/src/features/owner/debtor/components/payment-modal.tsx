"use client";

import { useState } from "react";
import { COLORS } from "@/shared/lib/theme";
import type { DebtorSummary } from "@/features/owner/debtor/types";

const IDR = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
});

interface Props {
  debtor: DebtorSummary;
  onSubmit: (amount: number, note?: string) => Promise<void>;
  onClose: () => void;
}

export function PaymentModal({ debtor, onSubmit, onClose }: Props) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(amount.replace(/\D/g, ""));
    if (!num || num <= 0) {
      setErr("Masukkan jumlah pembayaran yang valid");
      return;
    }
    if (num > debtor.totalDebt) {
      setErr(`Jumlah melebihi total piutang (${IDR.format(debtor.totalDebt)})`);
      return;
    }
    setSaving(true);
    try {
      await onSubmit(num, note.trim() || undefined);
      onClose();
    } catch (ex) {
      setErr((ex as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function handleAmountChange(raw: string) {
    const digits = raw.replace(/\D/g, "");
    setAmount(digits ? Number(digits).toLocaleString("id-ID") : "");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-orange-50 rounded-lg px-4 py-3">
        <div className="text-[12px] text-orange-700 font-medium">{debtor.memberName}</div>
        <div className="text-[11px] text-orange-600 mt-0.5">
          Sisa piutang: <strong>{IDR.format(debtor.totalDebt)}</strong>
        </div>
      </div>

      <div>
        <label className="block text-[12px] font-medium text-gray-700 mb-1">
          Jumlah Pembayaran <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-gray-400">
            Rp
          </span>
          <input
            value={amount}
            onChange={(e) => handleAmountChange(e.target.value)}
            placeholder="0"
            className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-[13px] focus:outline-none focus:border-gray-400"
          />
        </div>
        <button
          type="button"
          onClick={() => handleAmountChange(String(debtor.totalDebt))}
          className="mt-1 text-[11px] text-blue-600 hover:underline"
        >
          Bayar lunas ({IDR.format(debtor.totalDebt)})
        </button>
      </div>

      <div>
        <label className="block text-[12px] font-medium text-gray-700 mb-1">Catatan</label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="cth. Transfer BCA, Bayar cash, dll."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-[13px] focus:outline-none focus:border-gray-400"
        />
      </div>

      {err && <p className="text-[12px] text-red-500">{err}</p>}

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-4 py-2 text-[13px] border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={saving}
          className="flex-1 px-4 py-2 text-[13px] rounded-lg text-white font-medium transition disabled:opacity-60"
          style={{ background: COLORS.brand }}
        >
          {saving ? "Menyimpan..." : "Catat Pembayaran"}
        </button>
      </div>
    </form>
  );
}
