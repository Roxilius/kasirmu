import { getPendingActionsBySubId } from "@/features/admin/pending-actions/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const data = await getPendingActionsBySubId(id);
  return apiSuccess(data, req);
}
