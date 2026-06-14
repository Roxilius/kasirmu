import { createStockIn } from "@/features/owner/stok/api/service";
import { apiCreated } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function POST(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { outletId, items, note } = await req.json();
  const data = await createStockIn(outletId, items, note);
  return apiCreated(data, req);
}
