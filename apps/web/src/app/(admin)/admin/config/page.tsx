import { requireRolePage } from "@/features/auth/api/guard";
import { getConfigScreen } from "@/features/admin/config/api/views";
import { ConfigView } from "@/features/admin/config";

export default async function ConfigPage() {
  await requireRolePage("SUPER_ADMIN");
  const data = await getConfigScreen();
  return <ConfigView initialData={data} />;
}
