import { getSubscription, scheduleDowngrade } from "@/features/owner/langganan/api/service";
import { apiBadRequest, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

/** Jadwalkan downgrade (tanpa tagihan) — berlaku di akhir periode. */
export async function POST(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const { pkg } = await req.json();

  const data = await getSubscription();
  const target = data.plans.find((p) => p.id === pkg);
  const current = data.plans.find((p) => p.id === data.activePackage);
  if (!target) return apiBadRequest("Paket tidak dikenal.", req);
  if (!current || target.price >= current.price) {
    return apiBadRequest("Downgrade memerlukan paket dengan harga lebih rendah.", req);
  }
  return apiSuccess(await scheduleDowngrade(pkg), req);
}

/** Batalkan downgrade terjadwal. */
export async function DELETE(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  return apiSuccess(await scheduleDowngrade(null), req);
}
