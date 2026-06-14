import {
  ArrowUp,
  CreditCard,
  FileText,
  Lock,
  Package,
  Users,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UserActivityItem } from "@kasirmu/types";

const ICON_MAP: Record<string, LucideIcon> = {
  Lock,
  FileText,
  Users,
  Package,
  ArrowUp,
  XCircle,
  CreditCard,
};

export function OwnerActivity({ activity }: { activity: UserActivityItem[] }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
      <div className="text-[15px] font-semibold text-gray-900 mb-1">Activity Timeline</div>
      <div className="text-[11px] text-gray-500 mb-4">
        Aktivitas owner di platform — 30 hari terakhir
      </div>
      <div className="relative pl-6">
        <div className="absolute left-2 top-1 bottom-1 w-px bg-gray-200" />
        <div className="space-y-3">
          {activity.map((a, i) => {
            const Icon = ICON_MAP[a.iconName] ?? Lock;
            return (
              <div key={`${a.event}-${i}`} className="relative">
                <div
                  className="absolute -left-5.5 top-0.5 w-4 h-4 rounded-full flex items-center justify-center bg-white border-2"
                  style={{ borderColor: a.color }}
                >
                  <Icon size={9} style={{ color: a.color }} />
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="text-[13px] font-medium text-gray-900">{a.event}</div>
                    <div className="text-[12px] text-gray-600 mt-0.5">{a.detail}</div>
                    <div className="text-[11px] text-gray-400 mt-0.5">{a.time}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
