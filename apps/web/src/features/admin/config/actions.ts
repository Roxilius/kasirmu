"use server";

import { revalidatePath } from "next/cache";
import type { PaymentConfigInput } from "@kasirmu/types";
import { serverApiSend } from "@/server/server-client";

export async function savePaymentConfigAction(input: PaymentConfigInput): Promise<void> {
  const resp = await serverApiSend("/api/admin/config/payment", "PUT", input);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath("/admin/config");
}
