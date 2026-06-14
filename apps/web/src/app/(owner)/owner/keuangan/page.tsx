import { requireRolePage } from "@/features/auth/api/guard";
import { getKeuanganScreen, type KeuanganFilter } from "@/features/owner/keuangan/api/views";
import { KeuanganView } from "@/features/owner/keuangan";

export default async function KeuanganPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("OWNER");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const filter: KeuanganFilter = {
    mode: str(sp.mode) === "range" ? "range" : "month",
    year: str(sp.year) ? Number(str(sp.year)) : undefined,
    month: str(sp.month) ? Number(str(sp.month)) : undefined,
    from: str(sp.from),
    to: str(sp.to),
  };

  const data = await getKeuanganScreen(filter);
  return <KeuanganView initialData={data} />;
}
