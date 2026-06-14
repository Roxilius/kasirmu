"use server";

import { revalidatePath } from "next/cache";
import { serverApiSend } from "@/server/server-client";

const SCREEN_PATH = "/owner/transaksi";

export async function approveCancelAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/transactions/${id}`, "PUT", { action: "approve_cancel" });
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function rejectCancelAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/transactions/${id}`, "PUT", { action: "reject_cancel" });
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}
