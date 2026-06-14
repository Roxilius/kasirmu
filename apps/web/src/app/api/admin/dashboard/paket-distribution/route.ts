import { getPaketDistribution } from "@/features/admin/dashboard/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const data = await getPaketDistribution();
  return apiSuccess(data, req);
}
