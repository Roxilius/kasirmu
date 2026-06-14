import { changePackage } from "@/features/owner/langganan/api/service";
import { requireRole } from "@/features/auth/api/guard";
import type { OwnerPackage } from "@/features/owner/outlet/types";

/**
 * Callback gateway (MOCK): owner kembali setelah membayar upgrade. BE asli mengaktifkan paket
 * via webhook setelah pembayaran terverifikasi; mock menerapkannya di sini lalu memulangkan
 * browser ke layar langganan. Saat API_BASE_URL diisi, route ini tak dipakai.
 */
export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const pkg = new URL(req.url).searchParams.get("pkg") as OwnerPackage | null;
  if (pkg) await changePackage(pkg);
  return Response.redirect(new URL("/owner/langganan?tab=subscription", req.url), 303);
}
