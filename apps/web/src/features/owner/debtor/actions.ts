"use server";

import { revalidatePath } from "next/cache";
import type { DebtRecord, Member } from "@kasirmu/types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet, serverApiSend } from "@/server/server-client";

const SCREEN_PATH = "/owner/debtor";

export async function recordPaymentAction(
  memberId: string,
  amount: number,
  note?: string,
): Promise<{ ok: boolean; error?: string }> {
  const resp = await serverApiSend("/api/debtor/payment", "POST", { memberId, amount, note });
  if (!resp.success) return { ok: false, error: resp.message };
  revalidatePath(SCREEN_PATH);
  return { ok: true };
}

/** Detail piutang per member (member + halaman pertama riwayat) untuk modal. */
export async function fetchDebtorDetailAction(
  memberId: string,
): Promise<{ member: Member; records: PageResponse<DebtRecord> } | null> {
  return serverApiGet<{ member: Member; records: PageResponse<DebtRecord> }>(
    `/api/debtor/${memberId}`,
  );
}

/** Halaman berikutnya riwayat piutang per member ("muat lebih"). */
export async function fetchDebtorRecordsAction(
  memberId: string,
  page: number,
  size = 10,
): Promise<PageResponse<DebtRecord> | null> {
  const qs = new URLSearchParams({ page: String(page), size: String(size) });
  return serverApiGet<PageResponse<DebtRecord>>(`/api/debtor/${memberId}/records?${qs}`);
}
