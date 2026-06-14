"use server";

import { revalidatePath } from "next/cache";
import type { Owner, OwnerStatus, OwnerUpsertInput } from "@kasirmu/types";
import { serverApiSend } from "@/server/server-client";

/**
 * Server Actions untuk mutasi Owner. Berjalan di server (lapisan BFF):
 * memanggil backend via `serverApiSend` lalu menyegarkan cache halaman.
 */

export async function setOwnerStatusAction(owner: Owner, status: OwnerStatus): Promise<void> {
  await serverApiSend(`/api/admin/owners/${owner.id}`, "PUT", {
    name: owner.name,
    email: owner.email,
    business: owner.business,
    biz_type: owner.biz_type,
    city: owner.city,
    phone: owner.phone,
    paket: owner.paket,
    nik: owner.nik,
    trialEnds: owner.trialEnds,
    status,
  });
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${owner.id}`);
}

export async function upsertOwnerAction(input: OwnerUpsertInput): Promise<void> {
  const resp = await serverApiSend<Owner>(
    input.id ? `/api/admin/owners/${input.id}` : "/api/admin/owners",
    input.id ? "PUT" : "POST",
    input,
  );
  if (!resp.success) throw new Error(resp.message);
  revalidatePath("/admin/users");
  if (input.id) revalidatePath(`/admin/users/${input.id}`);
}

export async function resetOwnerPasswordAction(id: string): Promise<string> {
  const resp = await serverApiSend<{ tempPassword: string }>(
    `/api/admin/owners/${id}/reset-password`,
    "POST",
  );
  if (!resp.success || !resp.data) throw new Error(resp.message);
  return resp.data.tempPassword;
}
