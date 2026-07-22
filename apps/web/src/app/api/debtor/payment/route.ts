import { NextRequest } from "next/server";
import { createPaymentRecord } from "@/features/owner/debtor/api/service";
import { apiCreated, apiBadRequest, apiNotFound, apiError } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const body = await req.json();
    if (!body.memberId) return apiBadRequest("Member wajib dipilih");
    if (!body.amount || Number(body.amount) <= 0)
      return apiBadRequest("Jumlah pembayaran harus lebih dari 0");
    const data = await createPaymentRecord({
      memberId: body.memberId,
      amount: Number(body.amount),
      note: body.note?.trim() || undefined,
    });
    return apiCreated(data);
  } catch (e) {
    if (e instanceof Error && e.message.includes("tidak ditemukan")) return apiNotFound(e.message);
    if (e instanceof Error && e.message.includes("melebihi")) return apiBadRequest(e.message);
    return apiError(e instanceof Error ? e.message : "Gagal mencatat pembayaran");
  }
}
