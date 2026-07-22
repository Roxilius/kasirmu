import { getProducts } from "@/features/owner/produk/api/service";
import { apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

/** Generates a unique SKU from a product name.
 *  Formula: first letter of each word (up to 3) + zero-padded count
 *  e.g. "Kopi Susu Gula Aren" â†’ "KSG-009"
 */
export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { searchParams } = new URL(req.url);
  const name = searchParams.get("name") ?? "";

  const words = name.trim().toUpperCase().split(/\s+/).filter(Boolean);
  const prefix =
    words
      .slice(0, 3)
      .map((w) => w[0])
      .join("") || "PRD";

  const products = await getProducts();
  // SKU di level varian → scan seluruh SKU varian.
  const existing = products
    .flatMap((p) => p.variants.map((v) => v.sku))
    .filter((s) => s.startsWith(prefix + "-"))
    .map((s) => parseInt(s.slice(prefix.length + 1), 10))
    .filter((n) => !isNaN(n));

  const next = existing.length > 0 ? Math.max(...existing) + 1 : 1;
  const sku = `${prefix}-${String(next).padStart(3, "0")}`;

  return apiSuccess({ sku }, req);
}
