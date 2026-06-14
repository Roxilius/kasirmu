import { deleteOutlet, getOutletById, updateOutlet } from "@/features/owner/outlet/api/service";
import { apiNoContent, apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const outlet = await getOutletById(id);
  if (!outlet) return apiNotFound("Not found", req);
  return apiSuccess(outlet, req);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const body = await req.json();
  const outlet = await updateOutlet(id, body);
  if (!outlet) return apiNotFound("Not found", req);
  return apiSuccess(outlet, req);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const ok = await deleteOutlet(id);
  if (!ok) return apiNotFound("Not found", req);
  return apiNoContent(req);
}
