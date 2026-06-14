import { requireRolePage } from "@/features/auth/api/guard";
import { getDebtorScreen, type DebtorFilter } from "@/features/owner/debtor/api/views";
import { DebtorView } from "@/features/owner/debtor";

export default async function DebtorPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("OWNER");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const filter: DebtorFilter = {
    page: Math.max(0, Number(str(sp.page) ?? 0)),
    size: 10,
  };

  const data = await getDebtorScreen(filter);
  return <DebtorView initialData={data} />;
}
