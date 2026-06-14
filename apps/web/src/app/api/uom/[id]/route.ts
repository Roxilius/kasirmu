import { deleteUom, updateUom } from "@/features/owner/produk/api/service";
import { apiNoContent, apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const { name } = await req.json();
  const uom = await updateUom(id, name);
  if (!uom) return apiNotFound("Not found", req);
  return apiSuccess(uom, req);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const ok = await deleteUom(id);
  if (!ok) return apiNotFound("Not found", req);
  return apiNoContent(req);
}
