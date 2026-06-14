import { forceCloseShift, getShiftById } from "@/features/owner/kasir/api/shift-service";
import { apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const shift = await getShiftById(id);
  if (!shift) return apiNotFound("Not found", req);
  return apiSuccess(shift, req);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const shift = await forceCloseShift(id);
  if (!shift) return apiNotFound("Not found", req);
  return apiSuccess(shift, req);
}
