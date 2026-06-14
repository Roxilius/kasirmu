import { getSubscriptions } from "@/features/admin/subscriptions/api/service";
import { apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 20));
  const status = url.searchParams.get("status");
  const paket = url.searchParams.get("paket");
  const cycle = url.searchParams.get("cycle");
  const q = (url.searchParams.get("q") ?? "").toLowerCase();

  let subs = await getSubscriptions();
  if (status) subs = subs.filter((s) => s.status === status);
  if (paket) subs = subs.filter((s) => s.paket === paket);
  if (cycle) subs = subs.filter((s) => s.cycle === cycle);
  if (q) {
    subs = subs.filter(
      (s) =>
        s.ownerName.toLowerCase().includes(q) ||
        s.business.toLowerCase().includes(q) ||
        s.subNo.toLowerCase().includes(q),
    );
  }

  const total = subs.length;
  const content = subs.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, total), req);
}
