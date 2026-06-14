import type { OtherIncomeFormValues } from "@/features/owner/keuangan/types";
import { deleteOtherIncome, updateOtherIncome } from "@/features/owner/keuangan/api/service";
import { apiNoContent, apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const body = (await req.json()) as Partial<OtherIncomeFormValues>;
  const updated = await updateOtherIncome(id, body);
  if (!updated) return apiNotFound("Not found", req);
  return apiSuccess(updated, req);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const ok = await deleteOtherIncome(id);
  if (!ok) return apiNotFound("Not found", req);
  return apiNoContent(req);
}
