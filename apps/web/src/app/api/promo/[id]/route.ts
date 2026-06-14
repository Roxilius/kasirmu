import { deleteDiscount, updateDiscount } from "@/features/owner/promo/api/service";
import { apiNoContent, apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const body = await req.json();
  const updated = await updateDiscount(id, body);
  if (!updated) return apiNotFound("Diskon tidak ditemukan", req);
  return apiSuccess(updated, req);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const ok = await deleteDiscount(id);
  if (!ok) return apiNotFound("Diskon tidak ditemukan", req);
  return apiNoContent(req);
}
