import { notFound } from "next/navigation";
import { requireRolePage } from "@/features/auth/api/guard";
import { getOwnerDetailView } from "@/features/admin/users/api/views";
import { UserDetailView } from "@/features/admin/users/components/user-detail-view";

export default async function UserDetailPage(props: PageProps<"/admin/users/[id]">) {
  await requireRolePage("SUPER_ADMIN");
  const { id } = await props.params;
  const data = await getOwnerDetailView(id);
  if (!data) notFound();
  return <UserDetailView initialData={data} />;
}
