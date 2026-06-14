import { createCategory, getCategories } from "@/features/owner/produk/api/service";
import { apiCreated, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const data = await getCategories();
  return apiSuccess(data, req);
}

export async function POST(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { name } = await req.json();
  const category = await createCategory(name);
  return apiCreated(category, req);
}
