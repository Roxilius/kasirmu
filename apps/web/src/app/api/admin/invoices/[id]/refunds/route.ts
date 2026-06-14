import { createRefund, getRefundsByInvoiceId } from "@/features/admin/payments/api/service";
import { apiCreated, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const data = await getRefundsByInvoiceId(id);
  return apiSuccess(data, req);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const body = await req.json();
  const refund = await createRefund({ invoiceId: id, ...body });
  return apiCreated(refund, req);
}
