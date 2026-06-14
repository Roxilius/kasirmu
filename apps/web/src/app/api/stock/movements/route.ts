import { getStockMovements } from "@/features/owner/stok/api/service";
import { apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 15));
  const outletId = url.searchParams.get("outletId") ?? undefined;
  const productId = url.searchParams.get("productId") ?? undefined;
  const variantId = url.searchParams.get("variantId") ?? undefined;
  const type = url.searchParams.get("type") ?? undefined;

  const list = await getStockMovements({ outletId, productId, variantId, type });
  const content = list.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, list.length), req);
}
