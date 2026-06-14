import "server-only";
import type { Member, MemberType } from "@kasirmu/types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet } from "@/server/server-client";

export interface MemberFilter {
  tab: "members" | "types";
  page: number;
  size: number;
  type?: string;
  status?: string;
}

/** View model layar Member — tab daftar member / tipe member. */
export interface MemberScreenView {
  filter: MemberFilter;
  memberTypes: MemberType[];
  members: PageResponse<Member> | null;
}

export async function getMemberScreen(filter: MemberFilter): Promise<MemberScreenView> {
  let membersReq: Promise<PageResponse<Member> | null> = Promise.resolve(null);
  if (filter.tab === "members") {
    const qs = new URLSearchParams({ page: String(filter.page), size: String(filter.size) });
    if (filter.type) qs.set("memberTypeId", filter.type);
    if (filter.status) qs.set("status", filter.status);
    membersReq = serverApiGet<PageResponse<Member>>(`/api/members?${qs}`);
  }

  const [memberTypes, members] = await Promise.all([
    serverApiGet<MemberType[]>("/api/member-types"),
    membersReq,
  ]);

  return { filter, memberTypes: memberTypes ?? [], members: members ?? null };
}
