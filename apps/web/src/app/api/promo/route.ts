import { createDiscount, getDiscounts } from "@/features/owner/promo/api/service";
import { apiCreated, apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 10));
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const isActiveParam = url.searchParams.get("isActive");

  let list = await getDiscounts();
  if (q) list = list.filter((d) => d.name.toLowerCase().includes(q));
  if (isActiveParam === "true" || isActiveParam === "false") {
    const want = isActiveParam === "true";
    list = list.filter((d) => d.isActive === want);
  }

  const content = list.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, list.length), req);
}

export async function POST(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const body = await req.json();
  return apiCreated(await createDiscount(body), req);
}
