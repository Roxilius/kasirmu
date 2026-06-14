import { getTransactionStats, type TransactionQuery } from "@/features/owner/transaksi/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;

  const p = new URL(req.url).searchParams;
  const query: TransactionQuery = {
    outletId: p.get("outletId") ?? undefined,
    kasirId:  p.get("kasirId")  ?? undefined,
    method:   p.get("method")   ?? undefined,
    status:   p.get("status")   ?? undefined,
    q:        p.get("q")        ?? undefined,
    from:     p.get("from")     ?? undefined,
    to:       p.get("to")       ?? undefined,
  };
  return apiSuccess(await getTransactionStats(query), req);
}
