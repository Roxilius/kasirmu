import { deletePaket, getPaketById, upsertPaket } from "@/features/admin/paket/api/service";
import { apiNoContent, apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const paket = await getPaketById(id);
  if (!paket) return apiNotFound("Paket tidak ditemukan", req);
  return apiSuccess(paket, req);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const body = await req.json();
  const paket = await upsertPaket({ ...body, id });
  return apiSuccess(paket, req);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const ok = await deletePaket(id);
  if (!ok) return apiNotFound("Paket tidak ditemukan", req);
  return apiNoContent(req);
}
