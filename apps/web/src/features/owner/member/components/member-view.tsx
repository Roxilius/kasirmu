"use client";

import { Layers, UserRound } from "lucide-react";
import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { COLORS, BRAND_DARK, BRAND_LIGHT } from "@/shared/lib/theme";
import {
  createMemberAction,
  createMemberTypeAction,
  deleteMemberAction,
  deleteMemberTypeAction,
  updateMemberAction,
  updateMemberTypeAction,
} from "../actions";
import type { MemberScreenView } from "../api/views";
import type { MemberFormValues, MemberTypeFormValues } from "@/features/owner/member/types";
import { TabMemberTypes } from "./tab-member-types";
import { TabMembers } from "./tab-members";

const TABS = [
  { id: "types", label: "Tipe Member", icon: Layers },
  { id: "members", label: "Daftar Member", icon: UserRound },
] as const;

export function MemberView({ initialData }: { initialData: MemberScreenView }) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const { filter, memberTypes, members } = initialData;
  const active = filter.tab;

  const switchTab = (id: "members" | "types") => {
    startTransition(() => {
      router.push(id === "members" ? pathname : `${pathname}?tab=types`);
    });
  };

  const refresh = () => router.refresh();

  // Wrapper: action mengembalikan {ok,error}; throw client-side agar form menampilkan pesan.
  const onCreateType = async (v: MemberTypeFormValues) => {
    const r = await createMemberTypeAction(v);
    if (!r.ok) throw new Error(r.error);
    refresh();
  };
  const onUpdateType = async (id: string, v: MemberTypeFormValues) => {
    const r = await updateMemberTypeAction(id, v);
    if (!r.ok) throw new Error(r.error);
    refresh();
  };
  const onDeleteType = async (id: string) => {
    const r = await deleteMemberTypeAction(id);
    if (!r.ok) throw new Error(r.error);
    refresh();
  };
  const onCreateMember = async (v: MemberFormValues) => {
    const r = await createMemberAction(v);
    if (!r.ok) throw new Error(r.error);
    refresh();
  };
  const onUpdateMember = async (id: string, v: MemberFormValues) => {
    const r = await updateMemberAction(id, v);
    if (!r.ok) throw new Error(r.error);
    refresh();
  };
  const onDeleteMember = async (id: string) => {
    const r = await deleteMemberAction(id);
    if (!r.ok) throw new Error(r.error);
    refresh();
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-5">
        <h1 className="text-[20px] font-semibold text-gray-900">Member</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">
          Kelola tipe member dan daftar pelanggan. Member dengan tipe kredit dapat berbelanja dengan
          utang.
        </p>
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200 overflow-x-auto overflow-y-hidden">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => switchTab(id)}
            className="flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium border-b-2 -mb-px transition whitespace-nowrap"
            style={
              active === id
                ? {
                    borderColor: COLORS.brand,
                    color: BRAND_DARK,
                    background: BRAND_LIGHT,
                    borderRadius: "6px 6px 0 0",
                  }
                : { borderColor: "transparent", color: COLORS.gray500 }
            }
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {active === "types" ? (
        <TabMemberTypes
          data={memberTypes}
          onCreate={onCreateType}
          onUpdate={onUpdateType}
          onDelete={onDeleteType}
        />
      ) : (
        <TabMembers
          data={members}
          memberTypes={memberTypes}
          filter={filter}
          onCreate={onCreateMember}
          onUpdate={onUpdateMember}
          onDelete={onDeleteMember}
        />
      )}
    </div>
  );
}
