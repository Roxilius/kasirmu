import { requireRolePage } from "@/features/auth/api/guard";
import { getTransaksiScreen, type TransaksiFilter } from "@/features/owner/transaksi/api/views";
import { TransactionList } from "@/features/owner/transaksi";

const PAGE_SIZE = 10;

export default async function TransaksiPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("OWNER");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const filter: TransaksiFilter = {
    page: Math.max(0, Number(str(sp.page) ?? 0)),
    size: PAGE_SIZE,
    outletId: str(sp.outletId),
    kasirId:  str(sp.kasirId),
    method:   str(sp.method),
    status:   str(sp.status),
    q:        str(sp.q),
    from:     str(sp.from),
    to:       str(sp.to),
  };

  const data = await getTransaksiScreen(filter);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-5">
        <h1 className="text-[20px] font-semibold text-gray-900">Transaksi</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">Pantau seluruh transaksi dari semua outlet</p>
      </div>
      <TransactionList initialData={data} filter={filter} />
    </div>
  );
}
