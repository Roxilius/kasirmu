import { Download } from "lucide-react";
import { requireRolePage } from "@/features/auth/api/guard";
import { getPaymentsScreen, type PaymentsListFilter } from "@/features/admin/payments/api/views";
import { PaymentsContent } from "@/features/admin/payments/components/payments-content";

const PAGE_SIZE = 15;

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("SUPER_ADMIN");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const filter: PaymentsListFilter = {
    page: Math.max(0, Number(str(sp.page) ?? 0)),
    size: PAGE_SIZE,
    status: str(sp.status),
    method: str(sp.method),
    q: str(sp.q),
  };

  const data = await getPaymentsScreen(filter);
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-1">
        <div>
          <h1 className="text-[22px] font-medium text-gray-900">Payment Monitoring</h1>
          <p className="text-[13px] text-gray-500">
            Log seluruh transaksi pembayaran subscription — sukses, gagal, refund. Retry charge atau
            refund manual dari sini.
          </p>
        </div>
        <button
          type="button"
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] border border-gray-200 rounded-md hover:bg-gray-50"
        >
          <Download size={13} />
          Export
        </button>
      </div>

      <PaymentsContent initialData={data} filter={filter} />
    </div>
  );
}
