import { getInvoices } from "@/features/admin/payments/api/service";
import { apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 20));
  const status = url.searchParams.get("status") ?? undefined;
  const ownerId = url.searchParams.get("ownerId") ?? undefined;
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();

  let list = await getInvoices();
  if (status) list = list.filter((i) => i.status === status);
  if (ownerId) list = list.filter((i) => i.ownerId === ownerId);
  if (q) {
    list = list.filter(
      (i) => i.invoiceNo.toLowerCase().includes(q) || i.ownerName.toLowerCase().includes(q),
    );
  }

  const content = list.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, list.length), req);
}
