import type { OwnerDashboardView } from "@/features/owner/dashboard/api/views";
import { OwnerDashboardTabs } from "./dashboard-tabs";

export function DashboardView({ data }: { data: OwnerDashboardView }) {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-1">
        <div>
          <h1 className="text-[22px] font-medium text-gray-900">Dashboard Bisnis</h1>
          <p className="text-[13px] text-gray-500">Performa harian semua outlet — hari ini</p>
        </div>
      </div>
      <OwnerDashboardTabs data={data} />
    </div>
  );
}
