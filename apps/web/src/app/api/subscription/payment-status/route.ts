import { getSubscriptionPaymentStatus } from "@/features/owner/langganan/api/service";
import { apiBadRequest, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

/**
 * Poll status pembayaran langganan (Core API). Saat lunas, server menerapkan efek (paket aktif /
 * invoice lunas) secara idempoten lalu balik statusnya untuk dipantau FE.
 */
export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const orderId = new URL(req.url).searchParams.get("orderId");
  if (!orderId) return apiBadRequest("orderId wajib diisi.", req);
  const status = await getSubscriptionPaymentStatus(orderId);
  return apiSuccess({ orderId, status }, req);
}
