import { getMidtransClientInfo } from "@/features/owner/langganan/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

/** clientKey publik Midtrans (aman ke browser) untuk tokenisasi kartu di FE. */
export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  return apiSuccess(getMidtransClientInfo(), req);
}
