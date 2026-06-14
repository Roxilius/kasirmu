import { deriveLaporan } from "@/server/_mock/derive";
import type { LaporanFilter } from "@/features/owner/laporan/types";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;

  const params = new URL(req.url).searchParams;
  const periodDays = params.get("periodDays");
  const filter: LaporanFilter = {
    periodDays: periodDays ? Number(periodDays) : undefined,
    from: params.get("from") ?? undefined,
    to: params.get("to") ?? undefined,
  };

  const data = await deriveLaporan(filter);
  return apiSuccess(data, req);
}
