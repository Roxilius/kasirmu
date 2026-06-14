import { notFound } from "next/navigation";
import { requireRolePage } from "@/features/auth/api/guard";
import { getOwnerDashboardView } from "@/features/owner/dashboard/api/views";
import { DashboardView } from "@/features/owner/dashboard";

export default async function OwnerDashboardPage() {
  await requireRolePage("OWNER");
  const data = await getOwnerDashboardView();
  if (!data) notFound();
  return <DashboardView data={data} />;
}
