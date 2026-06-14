import { requireRolePage } from "@/features/auth/api/guard";
import {
  getSubscriptionsListView,
  type SubscriptionsListFilter,
} from "@/features/admin/subscriptions/api/views";
import { SubscriptionListPage } from "@/features/admin/subscriptions/components/subscription-list-page";

const PAGE_SIZE = 15;

export default async function SubscriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("SUPER_ADMIN");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const filter: SubscriptionsListFilter = {
    page: Math.max(0, Number(str(sp.page) ?? 0)),
    size: PAGE_SIZE,
    status: str(sp.status),
    paket: str(sp.paket),
    cycle: str(sp.cycle),
    q: str(sp.q),
  };

  const data = await getSubscriptionsListView(filter);
  return <SubscriptionListPage initialData={data} filter={filter} />;
}
