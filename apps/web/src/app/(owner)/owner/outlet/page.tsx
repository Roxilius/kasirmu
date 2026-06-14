import { requireRolePage } from "@/features/auth/api/guard";
import { getOutletScreen, type OutletFilter } from "@/features/owner/outlet/api/views";
import { OutletList } from "@/features/owner/outlet";

export default async function OutletPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("OWNER");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const filter: OutletFilter = {
    page: Math.max(0, Number(str(sp.page) ?? 0)),
    size: 6,
  };

  const data = await getOutletScreen(filter);
  return <OutletList initialData={data} />;
}
