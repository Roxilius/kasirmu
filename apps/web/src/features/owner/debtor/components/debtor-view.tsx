"use client";

import { useRouter } from "next/navigation";
import { recordPaymentAction } from "../actions";
import type { DebtorScreenView } from "../api/views";
import { DebtorList } from "./debtor-list";

export function DebtorView({ initialData }: { initialData: DebtorScreenView }) {
  const router = useRouter();

  const onPayment = async (memberId: string, amount: number, note?: string) => {
    const r = await recordPaymentAction(memberId, amount, note);
    if (!r.ok) throw new Error(r.error);
    router.refresh();
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-[20px] font-semibold text-gray-900">Piutang / Debtor</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">
          Daftar member yang memiliki piutang aktif. Klik baris untuk melihat detail dan mencatat
          pembayaran.
        </p>
      </div>

      <DebtorList data={initialData.debtors} stats={initialData.stats} onPayment={onPayment} />
    </div>
  );
}
