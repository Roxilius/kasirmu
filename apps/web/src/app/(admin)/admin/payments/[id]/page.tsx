import { notFound } from "next/navigation";
import { requireRolePage } from "@/features/auth/api/guard";
import { getInvoiceDetailView } from "@/features/admin/payments/api/views";
import { InvoiceDetailView } from "@/features/admin/payments/components/invoice-detail-view";

export default async function InvoiceDetailPage(props: PageProps<"/admin/payments/[id]">) {
  await requireRolePage("SUPER_ADMIN");
  const { id } = await props.params;
  const data = await getInvoiceDetailView(id);
  if (!data) notFound();
  return <InvoiceDetailView initialData={data} />;
}
