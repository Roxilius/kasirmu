import { createSubscriptionCharge } from "@/features/owner/langganan/api/service";
import { apiBadRequest, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";
import type { SubscriptionChargeInput } from "@/features/owner/langganan/types";

/**
 * Mulai pembayaran langganan via Midtrans Core API (UI custom, TANPA redirect Snap). Nominal &
 * orderId ditentukan server (anti-tamper); balik instruksi bayar (VA/QR/3DS) untuk dirender FE.
 */
export async function POST(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const input = (await req.json()) as SubscriptionChargeInput;
  if (input.purpose !== "upgrade" && input.purpose !== "invoice") {
    return apiBadRequest("Tujuan pembayaran tidak valid.", req);
  }
  try {
    return apiSuccess(await createSubscriptionCharge(input), req);
  } catch (err) {
    return apiBadRequest(err instanceof Error ? err.message : "Gagal memulai pembayaran.", req);
  }
}
