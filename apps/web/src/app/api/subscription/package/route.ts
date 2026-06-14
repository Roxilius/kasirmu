import { getSubscription } from "@/features/owner/langganan/api/service";
import { apiBadRequest, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

/**
 * Mulai UPGRADE paket → harus bayar dulu via gateway. BE membuat checkout & balik
 * redirect URL; FE redirect. Paket baru diaktifkan oleh callback/webhook setelah bayar sukses.
 * (Downgrade tidak lewat sini — dijadwalkan via `/subscription/downgrade`.)
 */
export async function POST(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { pkg } = await req.json();

  const data = await getSubscription();
  const target = data.plans.find((p) => p.id === pkg);
  const current = data.plans.find((p) => p.id === data.activePackage);
  if (!target) return apiBadRequest("Paket tidak dikenal.", req);
  if (!current || target.price <= current.price) {
    return apiBadRequest("Upgrade memerlukan paket dengan harga lebih tinggi.", req);
  }

  const token = `mock-upg-${crypto.randomUUID()}`;
  const origin = new URL(req.url).origin;
  const callback = `${origin}/api/subscription/package/callback?pkg=${pkg}&token=${token}`;
  const params = new URLSearchParams({
    intent: "pay",
    title: `Upgrade ke paket ${target.name}`,
    desc: "Pembayaran langganan via gateway.",
    amount: `Rp ${target.price.toLocaleString("id-ID")}`,
    next: callback,
    cancel: `${origin}/owner/langganan?tab=subscription`,
  });
  return apiSuccess({ token, redirectUrl: `${origin}/mock-gateway?${params.toString()}` }, req);
}
