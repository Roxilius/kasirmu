"use client";

import { Send, Wallet } from "lucide-react";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { COLORS, BRAND, BRAND_DARK, BRAND_LIGHT, ERR } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import { CurrencyInput } from "@/shared/ui/currency-input";

export interface RefundFormProps {
  invoiceId: string;
  paymentId: string;
  /** Maximum refundable amount (IDR). */
  maxAmount: number;
  /** Total invoice amount (IDR) — used for "refund full" shortcut. */
  totalAmount: number;
  onSubmit: (input: { paymentId: string; amount: number; reason: string }) => Promise<void>;
}

interface FormValues {
  amount: number;
  reason: string;
  type: "full" | "partial";
}

const PRESET_REASONS = [
  "Owner request: salah pilih cycle/paket",
  "Goodwill — kompensasi downtime / SLA breach",
  "Duplicate charge",
  "Subscription dibatalkan dalam masa refund window",
  "Chargeback dispute resolution",
];

export function RefundForm({
  paymentId,
  maxAmount,
  totalAmount,
  onSubmit: onSave,
}: RefundFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { amount: maxAmount, reason: "", type: "full" },
  });

  const [type, setType] = useState<"full" | "partial">("full");

  function switchType(next: "full" | "partial") {
    setType(next);
    setValue("type", next, { shouldDirty: true });
    if (next === "full") setValue("amount", maxAmount, { shouldDirty: true });
  }

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      await onSave({ paymentId, amount: values.amount, reason: values.reason });
      setSubmitted(true);
    });
  });

  if (submitted) {
    return (
      <div
        className="rounded-lg p-4 border-2"
        style={{ background: BRAND_LIGHT, borderColor: BRAND }}
      >
        <div className="flex items-center gap-2" style={{ color: BRAND_DARK }}>
          <Wallet size={16} />
          <div>
            <div className="text-[13px] font-medium">Refund request dikirim</div>
            <div className="text-[11.5px]">
              Akan diproses dalam 1–3 hari kerja. Status bisa dilihat di section Riwayat Refund.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="bg-white border border-gray-200 rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-[14px] font-medium text-gray-900">Buat Refund</div>
          <div className="text-[11px] text-gray-500">
            Maksimal yang bisa di-refund: <strong>{fmtRp(maxAmount)}</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <button
          type="button"
          onClick={() => switchType("full")}
          className="text-left p-3 border-2 rounded-md transition"
          style={
            type === "full"
              ? { borderColor: BRAND, background: COLORS.mintBg }
              : { borderColor: COLORS.gray200 }
          }
        >
          <div className="text-[12.5px] font-medium text-gray-900">Refund Penuh</div>
          <div className="text-[11px] text-gray-500 mt-0.5">{fmtRp(maxAmount)}</div>
        </button>
        <button
          type="button"
          onClick={() => switchType("partial")}
          className="text-left p-3 border-2 rounded-md transition"
          style={
            type === "partial"
              ? { borderColor: BRAND, background: COLORS.mintBg }
              : { borderColor: COLORS.gray200 }
          }
        >
          <div className="text-[12.5px] font-medium text-gray-900">Refund Sebagian</div>
          <div className="text-[11px] text-gray-500 mt-0.5">Tentukan jumlah custom</div>
        </button>
      </div>

      {type === "partial" && (
        <div className="mb-4">
          <label className="block text-[11px] uppercase tracking-wider text-gray-500 mb-1">
            Jumlah Refund (IDR)
          </label>
          <Controller
            name="amount"
            control={control}
            rules={{
              required: "Jumlah refund wajib diisi",
              min: { value: 1, message: "Minimal Rp 1" },
              max: { value: maxAmount, message: `Maksimal ${fmtRp(maxAmount)}` },
            }}
            render={({ field }) => (
              <CurrencyInput
                value={Number(field.value) || 0}
                onChange={field.onChange}
                className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400 font-mono"
              />
            )}
          />
          {errors.amount && (
            <div className="text-[10.5px] mt-1" style={{ color: ERR }}>
              {errors.amount.message}
            </div>
          )}
        </div>
      )}

      <div className="mb-4">
        <label className="block text-[11px] uppercase tracking-wider text-gray-500 mb-1">
          Alasan Refund
        </label>
        <textarea
          {...register("reason", {
            required: "Alasan refund wajib diisi",
            minLength: { value: 8, message: "Tulis alasan yang lebih jelas" },
          })}
          rows={3}
          placeholder="Jelaskan alasan refund untuk audit trail..."
          className="w-full px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400 resize-y"
        />
        {errors.reason && (
          <div className="text-[10.5px] mt-1" style={{ color: ERR }}>
            {errors.reason.message}
          </div>
        )}
        <div className="mt-1.5 flex items-center gap-1 flex-wrap">
          <span className="text-[10.5px] text-gray-400">Preset:</span>
          {PRESET_REASONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setValue("reason", r, { shouldDirty: true })}
              className="text-[10.5px] px-2 py-0.5 rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50"
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-gray-100">
        <div className="text-[11.5px] text-gray-500">
          Total invoice: <strong className="text-gray-900">{fmtRp(totalAmount)}</strong>
          {maxAmount !== totalAmount && (
            <>
              {" "}
              · Sisa refundable: <strong className="text-gray-900">{fmtRp(maxAmount)}</strong>
            </>
          )}
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] text-white rounded-md disabled:opacity-60"
          style={{ background: BRAND }}
        >
          <Send size={12} />
          {isPending ? "Mengirim..." : "Submit Refund"}
        </button>
      </div>
    </form>
  );
}
