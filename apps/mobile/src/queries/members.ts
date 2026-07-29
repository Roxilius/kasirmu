import { useMemo } from "react";
import { db } from "@/src/db/client";
import { useLiveQuery } from "@/src/db/reactive";
import { members, memberTypes, type MemberRow, type MemberTypeRow } from "@/src/db/schema";
import { toMember } from "@/src/db/dao";

export function useMembers(): MemberRow[] {
  const { data } = useLiveQuery(db.select().from(members));
  return useMemo(() => data.map(toMember), [data]);
}

export function useMemberTypes(): MemberTypeRow[] {
  const { data } = useLiveQuery(db.select().from(memberTypes));
  return data;
}
