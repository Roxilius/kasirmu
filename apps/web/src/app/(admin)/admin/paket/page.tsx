import { requireRolePage } from "@/features/auth/api/guard";
import { getPaketScreen } from "@/features/admin/paket/api/views";
import { PaketListPage } from "@/features/admin/paket/components/paket-list-page";

export default async function PaketPage() {
  await requireRolePage("SUPER_ADMIN");
  const data = await getPaketScreen();
  return <PaketListPage initialData={data} />;
}
