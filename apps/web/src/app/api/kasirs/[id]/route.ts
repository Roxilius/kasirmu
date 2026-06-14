import { deleteKasir, getKasirById, updateKasir } from "@/features/owner/kasir/api/kasir-service";
import { apiNoContent, apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const kasir = await getKasirById(id);
  if (!kasir) return apiNotFound("Not found", req);
  return apiSuccess(kasir, req);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const body = await req.json();
  const kasir = await updateKasir(id, body);
  if (!kasir) return apiNotFound("Not found", req);
  return apiSuccess(kasir, req);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const ok = await deleteKasir(id);
  if (!ok) return apiNotFound("Not found", req);
  return apiNoContent(req);
}
