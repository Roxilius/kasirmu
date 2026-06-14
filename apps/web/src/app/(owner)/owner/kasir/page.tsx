import { requireRolePage } from "@/features/auth/api/guard";
import { getKasirScreen, type KasirFilter } from "@/features/owner/kasir/api/views";
import { KasirView } from "@/features/owner/kasir";

export default async function KasirPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("OWNER");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const tab = str(sp.tab) === "shift" ? "shift" : "kasir";
  const stab = str(sp.stab) === "history" ? "history" : "active";

  const filter: KasirFilter = {
    tab,
    stab,
    page: Math.max(0, Number(str(sp.page) ?? 0)),
    size: tab === "shift" ? 10 : 6,
  };

  const data = await getKasirScreen(filter);
  return <KasirView initialData={data} />;
}
