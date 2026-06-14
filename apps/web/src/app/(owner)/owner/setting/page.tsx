import { requireRolePage } from "@/features/auth/api/guard";
import { getSettingScreen } from "@/features/owner/setting/api/views";
import { SettingView } from "@/features/owner/setting";

export default async function SettingPage() {
  await requireRolePage("OWNER");
  const settingsData = await getSettingScreen();
  return <SettingView data={settingsData} />;
}
