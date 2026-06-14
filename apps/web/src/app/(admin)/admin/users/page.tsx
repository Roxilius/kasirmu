import { requireRolePage } from "@/features/auth/api/guard";
import { getUsersListView, type UsersListFilter } from "@/features/admin/users/api/views";
import { UserListPage } from "@/features/admin/users/components/user-list-page";

const PAGE_SIZE = 15;

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("SUPER_ADMIN");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const filter: UsersListFilter = {
    page: Math.max(0, Number(str(sp.page) ?? 0)),
    size: PAGE_SIZE,
    paket: str(sp.paket),
    status: str(sp.status),
    q: str(sp.q),
  };

  const data = await getUsersListView(filter);
  return <UserListPage initialData={data} filter={filter} />;
}
