import { connectAutoRenewal } from "@/features/owner/langganan/api/service";
import { apiBadRequest, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

// Hanya kartu/e-wallet yang bisa di-tokenisasi untuk auto-charge.
const TOKENIZABLE = ["card", "ewallet"];

/**
 * Hubungkan akun auto-renewal via UI custom (TANPA redirect Snap). Kartu sudah ditokenisasi
 * client-side (clientKey); server menyimpan instrumen ter-mask via confirmBinding. BE asli memakai
 * `save_token_id`/account-linking gateway; mock menerapkannya langsung.
 */
export async function POST(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { method } = await req.json();
  if (!TOKENIZABLE.includes(method)) {
    return apiBadRequest("Metode ini tidak bisa dihubungkan untuk auto-renewal.", req);
  }
  return apiSuccess(await connectAutoRenewal(method), req);
}
