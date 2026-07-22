"use client";

import { useRouter } from "next/navigation";
import { createDiscountAction, deleteDiscountAction, updateDiscountAction } from "../actions";
import type { PromoScreenView } from "../api/views";
import type { DiscountConfig, DiscountFormValues } from "../types";
import { DiscountTab } from "./discount-tab";

export function PromoView({ initialData }: { initialData: PromoScreenView }) {
  const router = useRouter();
  const refresh = () => router.refresh();

  const onCreate = async (v: DiscountFormValues) => {
    await createDiscountAction(v);
    refresh();
  };
  const onUpdate = async (id: string, v: Partial<DiscountConfig>) => {
    await updateDiscountAction(id, v);
    refresh();
  };
  const onDelete = async (id: string) => {
    await deleteDiscountAction(id);
    refresh();
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-[20px] font-semibold text-gray-900">Diskon & Promo</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">
          Kelola diskon dan promo yang bisa dipilih kasir saat proses transaksi.
        </p>
      </div>

      <DiscountTab
        data={initialData.discounts}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onDelete={onDelete}
      />
    </div>
  );
}
