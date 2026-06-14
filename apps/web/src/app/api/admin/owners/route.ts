import { getOwners, upsertOwner } from "@/features/admin/users/api/service";
import { apiCreated, apiSuccess, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;

  const url = new URL(req.url);
  const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
  const size = Math.max(1, Number(url.searchParams.get("size") ?? 20));
  const status = url.searchParams.get("status");
  const paket = url.searchParams.get("paket");
  const q = (url.searchParams.get("q") ?? "").toLowerCase();

  let owners = await getOwners();
  if (status) owners = owners.filter((o) => o.status === status);
  if (paket) owners = owners.filter((o) => o.paket === paket);
  if (q) {
    owners = owners.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.business.toLowerCase().includes(q),
    );
  }

  const total = owners.length;
  const content = owners.slice(page * size, page * size + size);
  return apiSuccess(pageOf(content, page, size, total), req);
}

export async function POST(req: Request) {
  const auth = await requireRole(req, "SUPER_ADMIN");
  if (auth instanceof Response) return auth;
  const body = await req.json();
  const owner = await upsertOwner(body);
  return apiCreated(owner, req);
}
