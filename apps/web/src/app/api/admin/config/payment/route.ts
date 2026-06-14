import { getPaymentConfig, updatePaymentConfig } from "@/features/admin/config/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  return apiSuccess(await getPaymentConfig(), req);
}

export async function PUT(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const body = await req.json();
  return apiSuccess(await updatePaymentConfig(body), req);
}
