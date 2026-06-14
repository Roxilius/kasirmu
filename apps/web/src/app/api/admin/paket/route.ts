import { getPakets, upsertPaket } from "@/features/admin/paket/api/service";
import { apiCreated, apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 50));
  const data = await getPakets();
  const content = data.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, data.length), req);
}

export async function POST(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const body = await req.json();
  const paket = await upsertPaket(body);
  return apiCreated(paket, req);
}
