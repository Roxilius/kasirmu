import { getStockEntries } from "@/features/owner/stok/api/service";
import { apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 15));
  const outletId = url.searchParams.get("outletId") ?? undefined;
  const q = (url.searchParams.get("q") ?? "").toLowerCase();
  const status = url.searchParams.get("status");

  let list = await getStockEntries(outletId);
  if (q)
    list = list.filter(
      (s) =>
        s.productName.toLowerCase().includes(q) ||
        s.variantName.toLowerCase().includes(q) ||
        s.variantSku.toLowerCase().includes(q),
    );
  if (status) list = list.filter((s) => s.status === status);

  const content = list.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, list.length), req);
}
