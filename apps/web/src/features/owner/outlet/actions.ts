"use server";

import { revalidatePath } from "next/cache";
import type { OutletStatus } from "@kasirmu/types";
import type { OutletFormValues } from "./types";
import { serverApiSend } from "@/server/server-client";

const SCREEN_PATH = "/owner/outlet";

export async function createOutletAction(values: OutletFormValues): Promise<void> {
  const resp = await serverApiSend("/api/outlets", "POST", values);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

/** Update outlet — form edit & ubah status / kunci / buka kunci (kirim patch). */
export async function updateOutletAction(
  id: string,
  patch: Partial<OutletFormValues> | { status: OutletStatus },
): Promise<void> {
  const resp = await serverApiSend(`/api/outlets/${id}`, "PUT", patch);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function deleteOutletAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/outlets/${id}`, "DELETE");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}
