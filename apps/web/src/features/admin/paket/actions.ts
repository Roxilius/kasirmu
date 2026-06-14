"use server";

import { revalidatePath } from "next/cache";
import type { PaketUpsertInput } from "@kasirmu/types";
import { serverApiSend } from "@/server/server-client";

export async function upsertPaketAction(input: PaketUpsertInput): Promise<void> {
  const resp = await serverApiSend(
    input.id ? `/api/admin/paket/${input.id}` : "/api/admin/paket",
    input.id ? "PUT" : "POST",
    input,
  );
  if (!resp.success) throw new Error(resp.message);
  revalidatePath("/admin/paket");
}

export async function deletePaketAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/admin/paket/${id}`, "DELETE");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath("/admin/paket");
}
