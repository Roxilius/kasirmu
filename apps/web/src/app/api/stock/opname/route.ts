import { getStockOpnameTemplate, submitStockOpname } from "@/features/owner/stok/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { searchParams } = new URL(req.url);
  const outletId = searchParams.get("outletId") ?? "o1";
  const data = await getStockOpnameTemplate(outletId);
  return apiSuccess(data, req);
}

export async function POST(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const body = await req.json();
  const data = await submitStockOpname(body);
  return apiSuccess(data, req);
}
