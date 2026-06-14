import { getUserActivityTimeline } from "@/features/admin/dashboard/api/service";
import { apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;

  const { id } = await params;
  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 20));

  const all = await getUserActivityTimeline(id);
  const content = all.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, all.length), req);
}
