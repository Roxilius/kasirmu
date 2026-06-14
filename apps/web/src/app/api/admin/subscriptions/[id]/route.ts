import { getSubscriptionById } from "@/features/admin/subscriptions/api/service";
import { apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const sub = await getSubscriptionById(id);
  if (!sub) return apiNotFound("Subscription tidak ditemukan", req);
  return apiSuccess(sub, req);
}
