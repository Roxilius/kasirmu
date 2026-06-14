import { getInvoiceById } from "@/features/admin/payments/api/service";
import { apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const invoice = await getInvoiceById(id);
  if (!invoice) return apiNotFound("Invoice tidak ditemukan", req);
  return apiSuccess(invoice, req);
}
