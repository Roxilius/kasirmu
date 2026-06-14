import { getOwnerById, setOwnerStatus, upsertOwner } from "@/features/admin/users/api/service";
import { apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const owner = await getOwnerById(id);
  if (!owner) return apiNotFound("Owner tidak ditemukan", req);
  return apiSuccess(owner, req);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const body = await req.json();
  const owner = await upsertOwner({ ...body, id: id });
  return apiSuccess(owner, req);
}

/** Soft delete — nonaktifkan owner (status suspended). */
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const owner = await setOwnerStatus(id, "suspended");
  if (!owner) return apiNotFound("Owner tidak ditemukan", req);
  return apiSuccess(owner, req);
}
