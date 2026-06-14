import { resetOwnerPassword } from "@/features/admin/users/api/service";
import { apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const result = await resetOwnerPassword(id);
  if (!result) return apiNotFound("Owner tidak ditemukan", req);
  return apiSuccess(result, req);
}
