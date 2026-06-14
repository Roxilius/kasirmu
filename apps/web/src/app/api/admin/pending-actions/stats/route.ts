import { getPendingActionStats } from "@/features/admin/pending-actions/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const data = await getPendingActionStats();
  return apiSuccess(data, req);
}
