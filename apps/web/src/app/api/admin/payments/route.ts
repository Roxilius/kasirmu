import { getPaymentTransactions } from "@/features/admin/payments/api/service";
import { apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 20));
  const status = url.searchParams.get("status");
  const method = url.searchParams.get("method");
  const q = (url.searchParams.get("q") ?? "").toLowerCase();

  let tx = await getPaymentTransactions();
  if (status) tx = tx.filter((t) => t.status === status);
  if (method) tx = tx.filter((t) => t.method === method);
  if (q) {
    tx = tx.filter(
      (t) =>
        t.ownerName.toLowerCase().includes(q) ||
        t.business.toLowerCase().includes(q) ||
        t.payNo.toLowerCase().includes(q) ||
        t.invoiceNo.toLowerCase().includes(q),
    );
  }

  const total = tx.length;
  const content = tx.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, total), req);
}
