"use client";

import { Download, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { COLORS, BRAND } from "@/shared/lib/theme";
import type { Owner } from "@kasirmu/types";
import {
  resetOwnerPasswordAction,
  setOwnerStatusAction,
} from "@/features/admin/users/actions";
import type { UsersListFilter, UsersListView } from "@/features/admin/users/api/views";
import { ResetPasswordModal } from "./reset-password-modal";
import { UserListTable } from "./user-list-table";

export function UserListPage({
  initialData,
  filter,
}: {
  initialData: UsersListView;
  filter: UsersListFilter;
}) {
  const { page, stats } = initialData;
  const [resetTarget, setResetTarget] = useState<Owner | null>(null);

  const handleSuspend = (owner: Owner) => setOwnerStatusAction(owner, "suspended");
  const handleReactivate = (owner: Owner) => setOwnerStatusAction(owner, "active");

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-1">
        <div>
          <h1 className="text-[22px] font-medium text-gray-900">User Management</h1>
          <p className="text-[13px] text-gray-500">
            Kelola seluruh akun Owner — verifikasi, suspend, reset, lihat aktivitas.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] border border-gray-200 rounded-md hover:bg-gray-50"
          >
            <Download size={13} />
            <span className="hidden sm:inline">Export CSV</span>
            <span className="sm:hidden">Export</span>
          </button>
          <Link
            href="/admin/users/new"
            className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] text-white rounded-md"
            style={{ background: BRAND }}
          >
            <Plus size={13} />
            Invite Owner
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4 mb-5">
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Total Owner</div>
          <div className="text-[18px] font-medium text-gray-900 mt-1">{stats.total}</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Aktif</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: COLORS.brandDark2 }}>
            {stats.active}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Trial</div>
          <div className="text-[18px] font-medium mt-1" style={{ color: COLORS.goldFg }}>
            {stats.trial}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <div className="text-[11px] text-gray-500">Suspended / Past Due</div>
          <div className="text-[18px] font-medium text-gray-700 mt-1">
            {stats.suspendedOrPastDue}
          </div>
        </div>
      </div>

      <UserListTable
        owners={page.content}
        meta={page.metadata}
        filter={filter}
        onSuspend={handleSuspend}
        onReactivate={handleReactivate}
        onResetPassword={setResetTarget}
      />

      {resetTarget && (
        <ResetPasswordModal
          ownerName={resetTarget.name}
          onConfirm={() => resetOwnerPasswordAction(resetTarget.id)}
          onClose={() => setResetTarget(null)}
        />
      )}
    </div>
  );
}
