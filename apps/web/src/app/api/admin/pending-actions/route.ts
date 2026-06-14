import { getPendingActions } from "@/features/admin/pending-actions/api/service";
import { apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 20));
  const type = url.searchParams.get("type");
  const priority = url.searchParams.get("priority");

  let actions = await getPendingActions();
  if (type) actions = actions.filter((a) => a.type === type);
  if (priority) actions = actions.filter((a) => a.priority === priority);

  const total = actions.length;
  const content = actions.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, total), req);
}
