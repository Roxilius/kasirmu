import { Download } from "lucide-react";
import { requireRolePage } from "@/features/auth/api/guard";
import { getFailedQueueView, type FailedQueueFilter } from "@/features/admin/payments/api/views";
import { FailedContent } from "@/features/admin/payments/components/failed-content";
import { PAYMENT_FAILURE_REASONS } from "@kasirmu/constants";

const REASONS = PAYMENT_FAILURE_REASONS;

export default async function FailedPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("SUPER_ADMIN");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const reasonRaw = str(sp.reason);
  const filter: FailedQueueFilter = {
    reason: REASONS.find((r) => r === reasonRaw),
  };

  const data = await getFailedQueueView(filter);
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-1">
        <div>
          <h1 className="text-[22px] font-medium text-gray-900">Payment Monitoring</h1>
          <p className="text-[13px] text-gray-500">
            Pembayaran yang gagal — retry charge, kontak owner, atau mark cancelled.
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

      <FailedContent initialData={data} filter={filter} />
    </div>
  );
}
