import { getPaymentMethods, updatePaymentMethods } from "@/features/owner/setting/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const data = await getPaymentMethods();
  return apiSuccess(data, req);
}

export async function PUT(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const body = await req.json();
  const data = await updatePaymentMethods(body);
  return apiSuccess(data, req);
}
