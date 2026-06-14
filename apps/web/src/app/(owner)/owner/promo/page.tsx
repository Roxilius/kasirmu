import { requireRolePage } from "@/features/auth/api/guard";
import { getPromoScreen, type PromoFilter } from "@/features/owner/promo/api/views";
import { PromoView } from "@/features/owner/promo";

export default async function PromoPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("OWNER");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const status = str(sp.status);
  const filter: PromoFilter = {
    page: Math.max(0, Number(str(sp.page) ?? 0)),
    size: 10,
    q: str(sp.q),
    isActive: status === "active" ? true : status === "inactive" ? false : undefined,
  };

  const data = await getPromoScreen(filter);
  return <PromoView initialData={data} />;
}
