import { deriveSalesTrend } from "@/server/_mock/derive";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const data = await deriveSalesTrend();
  return apiSuccess(data, req);
}
