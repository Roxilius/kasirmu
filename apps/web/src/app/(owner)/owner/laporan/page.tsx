import { requireRolePage } from "@/features/auth/api/guard";
import { getLaporanScreen, type LaporanFilter } from "@/features/owner/laporan/api/views";
import { LaporanView } from "@/features/owner/laporan";

export default async function LaporanPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("OWNER");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const from = str(sp.from);
  const to = str(sp.to);
  const filter: LaporanFilter = {
    periodDays: str(sp.periodDays) ? Number(str(sp.periodDays)) : (from || to ? undefined : 30),
    from,
    to,
  };

  const data = await getLaporanScreen(filter);
  return <LaporanView initialData={data} />;
}
