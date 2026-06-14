import { queryTransactions, type TransactionQuery } from "@/features/owner/transaksi/api/service";
import { apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

function readQuery(url: URL): TransactionQuery {
  const p = url.searchParams;
  return {
    outletId: p.get("outletId") ?? undefined,
    kasirId:  p.get("kasirId")  ?? undefined,
    method:   p.get("method")   ?? undefined,
    status:   p.get("status")   ?? undefined,
    q:        p.get("q")        ?? undefined,
    from:     p.get("from")     ?? undefined,
    to:       p.get("to")       ?? undefined,
  };
}

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 10));

  const list = await queryTransactions(readQuery(url));
  const content = list.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, list.length), req);
}
