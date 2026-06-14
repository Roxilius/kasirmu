import { Download } from "lucide-react";
import { notFound } from "next/navigation";
import { requireRolePage } from "@/features/auth/api/guard";
import { getAdminDashboardView } from "@/features/admin/dashboard/api/views";
import { DashboardTabs } from "@/features/admin/dashboard/components/dashboard-tabs";

export default async function DashboardPage() {
  await requireRolePage("SUPER_ADMIN");
  const summary = await getAdminDashboardView();
  if (!summary) notFound();
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-1">
        <div>
          <h1 className="text-[22px] font-medium text-gray-900">Dashboard SaaS</h1>
          <p className="text-[13px] text-gray-500">Performa platform KasirMu — Mei 2026</p>
        </div>
        <button
          type="button"
          className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] border border-gray-200 rounded-md hover:bg-gray-50"
        >
          <Download size={13} />
          Export Laporan
        </button>
      </div>
      <DashboardTabs summary={summary} />
    </div>
  );
}
