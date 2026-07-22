import { createProduct, getProducts, SkuConflictError } from "@/features/owner/produk/api/service";
import { apiConflict, apiCreated, apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 10));
  const q = (url.searchParams.get("q") ?? "").toLowerCase();
  const categoryId = url.searchParams.get("categoryId");
  const status = url.searchParams.get("status");

  let list = await getProducts();
  if (q)
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.variants.some((v) => v.sku.toLowerCase().includes(q)),
    );
  if (categoryId) list = list.filter((p) => p.categoryId === categoryId);
  if (status) list = list.filter((p) => p.status === status);

  const content = list.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, list.length), req);
}

export async function POST(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const body = await req.json();
  try {
    const product = await createProduct(body);
    return apiCreated(product, req);
  } catch (e) {
    if (e instanceof SkuConflictError) return apiConflict(e.message, req);
    throw e;
  }
}
