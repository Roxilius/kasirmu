import { notFound } from "next/navigation";
import { requireRolePage } from "@/features/auth/api/guard";
import { getPaketFormData } from "@/features/admin/paket/api/views";
import { PaketFormPage } from "@/features/admin/paket/components/paket-form-page";

export default async function EditPaketPage(props: PageProps<"/admin/paket/[id]/edit">) {
  await requireRolePage("SUPER_ADMIN");
  const { id } = await props.params;
  const data = await getPaketFormData(id);
  if (!data.paket) notFound();
  return <PaketFormPage initialData={data} />;
}
