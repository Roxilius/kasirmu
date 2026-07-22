import {
  deleteProduct,
  getProductById,
  updateProduct,
  SkuConflictError,
} from "@/features/owner/produk/api/service";
import { apiConflict, apiNoContent, apiNotFound, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return apiNotFound("Not found", req);
  return apiSuccess(product, req);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const body = await req.json();
  try {
    const product = await updateProduct(id, body);
    if (!product) return apiNotFound("Not found", req);
    return apiSuccess(product, req);
  } catch (e) {
    if (e instanceof SkuConflictError) return apiConflict(e.message, req);
    throw e;
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { id } = await params;
  const ok = await deleteProduct(id);
  if (!ok) return apiNotFound("Not found", req);
  return apiNoContent(req);
}
