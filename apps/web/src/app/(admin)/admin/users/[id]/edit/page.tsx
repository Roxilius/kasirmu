import { notFound } from "next/navigation";
import { requireRolePage } from "@/features/auth/api/guard";
import { getOwnerForEdit } from "@/features/admin/users/api/views";
import { OwnerFormPage } from "@/features/admin/users/components/owner-form-page";

export default async function EditOwnerPage(props: PageProps<"/admin/users/[id]/edit">) {
  await requireRolePage("SUPER_ADMIN");
  const { id } = await props.params;
  const owner = await getOwnerForEdit(id);
  if (!owner) notFound();
  return <OwnerFormPage owner={owner} />;
}
