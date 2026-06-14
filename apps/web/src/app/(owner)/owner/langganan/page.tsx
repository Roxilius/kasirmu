import { requireRolePage } from "@/features/auth/api/guard";
import { getLanggananScreen } from "@/features/owner/langganan/api/views";
import { LanggananView } from "@/features/owner/langganan";

export default async function LanggananPage() {
  await requireRolePage("OWNER");
  const data = await getLanggananScreen();
  return <LanggananView initialData={data} />;
}
