import { getOutlets } from "@/features/owner/outlet/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

/** Daftar outlet penuh untuk opsi selector (dropdown filter / assign outlet). */
export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  return apiSuccess(await getOutlets(), req);
}
