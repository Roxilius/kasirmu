import { getSubscriptionHistoryByOwnerId } from "@/features/admin/users/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const data = await getSubscriptionHistoryByOwnerId(id);
  return apiSuccess(data, req);
}
