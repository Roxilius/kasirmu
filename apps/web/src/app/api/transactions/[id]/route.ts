import {
  approveCancel,
  getTransactionById,
  rejectCancel,
} from "@/features/owner/transaksi/api/service";
import { apiBadRequest, apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const trx = await getTransactionById(id);
  if (!trx) return apiNotFound("Not found", req);
  return apiSuccess(trx, req);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const { action } = (await req.json()) as { action: "approve_cancel" | "reject_cancel" };
  const trx = action === "approve_cancel" ? await approveCancel(id) : await rejectCancel(id);
  if (!trx) return apiBadRequest("Not found or invalid action", req);
  return apiSuccess(trx, req);
}
