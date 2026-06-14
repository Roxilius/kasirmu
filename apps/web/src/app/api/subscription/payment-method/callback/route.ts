import { confirmBinding } from "@/features/owner/langganan/api/service";
import { requireRole } from "@/features/auth/api/guard";
import type { SubscriptionPaymentMethod } from "@/features/owner/langganan/types";

/**
 * Callback gateway (MOCK): owner kembali setelah menyetujui penghubungan akun di gateway.
 * BE asli menyimpan instrumen ter-mask via webhook gateway; mock menerapkannya di sini lalu
 * memulangkan browser ke layar langganan. Saat API_BASE_URL diisi, route ini tak dipakai.
 */
export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const method = new URL(req.url).searchParams.get("method") as SubscriptionPaymentMethod | null;
  if (method) await confirmBinding(method);
  return Response.redirect(new URL("/owner/langganan?tab=billing", req.url), 303);
}
