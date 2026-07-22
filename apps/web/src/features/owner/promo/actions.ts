"use server";

import { revalidatePath } from "next/cache";
import type { DiscountConfig, DiscountFormValues } from "./types";
import { serverApiSend } from "@/server/server-client";

const SCREEN_PATH = "/owner/promo";

export async function createDiscountAction(values: DiscountFormValues): Promise<void> {
  const resp = await serverApiSend("/api/promo", "POST", values);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function updateDiscountAction(
  id: string,
  values: Partial<DiscountConfig>,
): Promise<void> {
  const resp = await serverApiSend(`/api/promo/${id}`, "PUT", values);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function deleteDiscountAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/promo/${id}`, "DELETE");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}
