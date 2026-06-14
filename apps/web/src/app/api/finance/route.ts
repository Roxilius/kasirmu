import { getFinanceData } from "@/features/owner/keuangan/api/service";
import type { FinanceFilter } from "@/features/owner/keuangan/types";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;

  const p = new URL(req.url).searchParams;
  const filter: FinanceFilter = {
    mode: p.get("mode") === "range" ? "range" : "month",
    year: p.get("year") ? Number(p.get("year")) : undefined,
    month: p.get("month") ? Number(p.get("month")) : undefined,
    from: p.get("from") ?? undefined,
    to: p.get("to") ?? undefined,
  };

  return apiSuccess(await getFinanceData(filter), req);
}
