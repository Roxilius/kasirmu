import { getFailedPayments } from "@/features/admin/payments/api/service";
import { apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 50));

  const failed = await getFailedPayments();
  const total = failed.length;
  const content = failed.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, total), req);
}
