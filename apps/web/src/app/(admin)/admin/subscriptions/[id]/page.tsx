import { notFound } from "next/navigation";
import { requireRolePage } from "@/features/auth/api/guard";
import { getSubscriptionDetailView } from "@/features/admin/subscriptions/api/views";
import { SubscriptionDetailView } from "@/features/admin/subscriptions/components/subscription-detail-view";

export default async function SubscriptionDetailPage(
  props: PageProps<"/admin/subscriptions/[id]">,
) {
  await requireRolePage("SUPER_ADMIN");
  const { id } = await props.params;
  const data = await getSubscriptionDetailView(id);
  if (!data) notFound();
  return <SubscriptionDetailView initialData={data} />;
}
