import { useMemo } from "react";
import { uuid } from "@kasirmu/calc";
import { db } from "@/src/db/client";
import { useLiveQuery } from "@/src/db/reactive";
import { members, memberTypes, type MemberRow, type MemberTypeRow } from "@/src/db/schema";
import { membersDao, toMember } from "@/src/db/dao";
import { enqueueMutation } from "@/src/sync/outbox";

export interface MemberForm {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  memberTypeId: string;
  status?: "active" | "inactive";
}

export function useMembers(): MemberRow[] {
  const { data } = useLiveQuery(db.select().from(members));
  return useMemo(() => data.map(toMember), [data]);
}

export function useMemberTypes(): MemberTypeRow[] {
  const { data } = useLiveQuery(db.select().from(memberTypes));
  return data;
}

const allTypes = (): MemberTypeRow[] => db.select().from(memberTypes).all();

function fromForm(
  form: MemberForm,
  types: MemberTypeRow[],
): Omit<MemberRow, "id" | "totalDebt" | "clientMemberId"> {
  const t = types.find((x) => x.id === form.memberTypeId) ?? types[0]!;
  return {
    name: form.name,
    phone: form.phone,
    email: form.email ?? "",
    address: form.address ?? "",
    memberTypeId: t.id,
    memberTypeName: t.name,
    canCredit: t.canCredit,
    status: form.status ?? "active",
  };
}

export function addMember(form: MemberForm): MemberRow {
  const member: MemberRow = {
    id: uuid(),
    totalDebt: 0,
    clientMemberId: null,
    ...fromForm(form, allTypes()),
  };
  membersDao.insert(member);
  // idempotencyKey = id member (dibuat device) → retry tak menggandakan member.
  enqueueMutation("member.create", member.id, member);
  return member;
}

export function updateMember(id: string, form: MemberForm): void {
  const current = membersDao.getById(id);
  if (!current) return;
  const next = { ...current, ...fromForm(form, allTypes()), id };
  membersDao.update(next);
  // Tiap penyuntingan = mutasi berbeda (nilai bisa berubah bolak-balik) → kunci baru.
  enqueueMutation("member.update", uuid(), { id, data: next });
}

export function deleteMember(id: string): { ok: boolean; error?: string } {
  const m = membersDao.getById(id);
  if (!m) return { ok: false, error: "Member tidak ditemukan" };
  if (m.totalDebt > 0) return { ok: false, error: "Tidak bisa hapus: masih ada piutang" };
  membersDao.remove(id);
  enqueueMutation("member.delete", id, { id });
  return { ok: true };
}
