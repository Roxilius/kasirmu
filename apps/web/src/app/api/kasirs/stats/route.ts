import { getKasirStats } from "@/features/owner/kasir/api/kasir-service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  return apiSuccess(await getKasirStats(), req);
}
