import { requireRolePage } from "@/features/auth/api/guard";
import {
  getPendingQueueView,
  type PendingQueueFilter,
} from "@/features/admin/subscriptions/api/views";
import { PendingQueuePage } from "@/features/admin/subscriptions/components/pending-queue-page";
import { PENDING_ACTION_TYPES } from "@kasirmu/constants";

const TYPES = PENDING_ACTION_TYPES;

export default async function PendingQueuePageRoute({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("SUPER_ADMIN");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const typeRaw = str(sp.type);
  const filter: PendingQueueFilter = {
    type: TYPES.find((t) => t === typeRaw),
    sort: str(sp.sort),
  };

  const data = await getPendingQueueView(filter);
  return <PendingQueuePage initialData={data} filter={filter} />;
}
