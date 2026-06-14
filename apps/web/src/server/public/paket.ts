import "server-only";
import { getPakets } from "@/features/admin/paket/api/service";
import type { PublicPaket } from "@/features/auth/types";

export async function getPublicPakets(): Promise<PublicPaket[]> {
  const all = await getPakets();
  return all
    .filter((p) => p.status === "active" && p.tier !== "enterprise")
    .map<PublicPaket>((p) => ({
      id: p.id,
      tier: p.tier,
      name: p.name,
      tagline: p.tagline,
      priceMonthly: p.priceMonthly,
      priceYearly: p.priceYearly,
      trialDays: p.trialDays,
      maxKasir: p.maxKasir,
      maxOutlet: p.maxOutlet,
      maxSku: p.maxSku,
    }));
}
