import { setBillingMode } from "@/features/owner/langganan/api/service";
import { apiBadRequest, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function PUT(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { mode } = await req.json();
  if (mode !== "auto" && mode !== "manual") {
    return apiBadRequest("Mode perpanjangan tidak valid", req);
  }
  return apiSuccess(await setBillingMode(mode), req);
}
