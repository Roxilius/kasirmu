import { getDebtorStats } from "@/features/owner/debtor/api/service";
import { apiSuccess, apiError } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    return apiSuccess(await getDebtorStats(), req);
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Gagal mengambil ringkasan piutang", req);
  }
}
