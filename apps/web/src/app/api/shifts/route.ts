import { queryShifts } from "@/features/owner/kasir/api/shift-service";
import { apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 10));
  const statusParam = url.searchParams.get("status");
  const status = statusParam === "active" || statusParam === "closed" ? statusParam : undefined;

  const list = await queryShifts(status);
  const content = list.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, list.length), req);
}
