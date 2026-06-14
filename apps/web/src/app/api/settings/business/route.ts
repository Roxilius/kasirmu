import { getBusinessSettings, updateBusinessSettings } from "@/features/owner/setting/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const data = await getBusinessSettings();
  return apiSuccess(data, req);
}

export async function PUT(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const body = await req.json();
  const data = await updateBusinessSettings(body);
  return apiSuccess(data, req);
}
