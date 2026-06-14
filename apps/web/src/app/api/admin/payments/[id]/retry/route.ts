import { retryPaymentCharge } from "@/features/admin/payments/api/service";
import { apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const result = await retryPaymentCharge(id);
  if (!result.ok) return apiNotFound("Payment tidak ditemukan", req);
  return apiSuccess(result, req);
}
