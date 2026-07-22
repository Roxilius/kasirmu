"use server";

import { revalidatePath } from "next/cache";
import type { KasirFormValues } from "./types";
import { serverApiSend } from "@/server/server-client";

const SCREEN_PATH = "/owner/kasir";

export async function createKasirAction(values: KasirFormValues): Promise<void> {
  const resp = await serverApiSend("/api/kasirs", "POST", values);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

/** Update kasir — dipakai form edit, toggle status, dan reset password (kirim patch). */
export async function updateKasirAction(
  id: string,
  patch: Partial<KasirFormValues>,
): Promise<void> {
  const resp = await serverApiSend(`/api/kasirs/${id}`, "PUT", patch);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function deleteKasirAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/kasirs/${id}`, "DELETE");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function forceCloseShiftAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/shifts/${id}`, "PUT");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}
