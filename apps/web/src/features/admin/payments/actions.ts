"use server";

import { revalidatePath } from "next/cache";
import { serverApiSend } from "@/server/server-client";

/** Buat refund untuk sebuah invoice. */
export async function createRefundAction(
  invoiceId: string,
  input: { paymentId: string; amount: number; reason: string },
): Promise<void> {
  const resp = await serverApiSend(`/api/admin/invoices/${invoiceId}/refunds`, "POST", input);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(`/admin/payments/${invoiceId}`);
}

/** Ulangi charge transaksi pembayaran yang gagal. */
export async function retryChargeAction(paymentId: string): Promise<void> {
  const resp = await serverApiSend(`/api/admin/payments/${paymentId}/retry`, "POST");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath("/admin/payments");
  revalidatePath("/admin/payments/failed");
}
