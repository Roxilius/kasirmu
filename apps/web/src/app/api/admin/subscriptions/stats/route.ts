import { getSubscriptionStats } from "@/features/admin/subscriptions/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const data = await getSubscriptionStats();
  return apiSuccess(data, req);
}
