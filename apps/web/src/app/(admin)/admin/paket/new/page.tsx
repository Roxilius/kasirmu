import { requireRolePage } from "@/features/auth/api/guard";
import { getPaketFormData } from "@/features/admin/paket/api/views";
import { PaketFormPage } from "@/features/admin/paket/components/paket-form-page";

export default async function NewPaketPage() {
  await requireRolePage("SUPER_ADMIN");
  const data = await getPaketFormData();
  return <PaketFormPage initialData={data} />;
}
