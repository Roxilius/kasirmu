"use server";

import type { Member, MemberType } from "@kasirmu/types";
import type { MemberTypeFormValues, MemberFormValues } from "../types";
import { MOCK_MEMBER_TYPES, MOCK_MEMBERS } from "./_mock/member";
import { mockStore, setAll } from "@/server/mock-store";

// ── In-memory store (persist antar-request via globalThis) ────────────────────
const store = mockStore("owner:member", () => ({
  memberTypes: [...MOCK_MEMBER_TYPES],
  members: [...MOCK_MEMBERS],
}));
const memberTypes = store.memberTypes;
const members = store.members;

function now() {
  return new Date().toISOString();
}

function uuid() {
  return crypto.randomUUID();
}

// ── Member Types ─────────────────────────────────────────────────────────────

export async function getMemberTypes(): Promise<MemberType[]> {
  return [...memberTypes];
}

export async function createMemberType(data: MemberTypeFormValues): Promise<MemberType> {
  const created: MemberType = {
    id: uuid(),
    name: data.name,
    canCredit: data.canCredit,
    tenorDays: data.tenorDays,
    description: data.description,
    createdAt: now(),
    updatedAt: now(),
  };
  setAll(memberTypes, [...memberTypes, created]);
  return created;
}

export async function updateMemberType(
  id: string,
  data: MemberTypeFormValues,
): Promise<MemberType> {
  const idx = memberTypes.findIndex((t) => t.id === id);
  if (idx === -1) throw new Error("Member type tidak ditemukan");

  const updated: MemberType = {
    ...memberTypes[idx],
    ...data,
    tenorDays: data.tenorDays,
    updatedAt: now(),
  };
  setAll(
    memberTypes,
    memberTypes.map((t) => (t.id === id ? updated : t)),
  );

  // Sync canCredit on members using this type
  setAll(
    members,
    members.map((m) =>
      m.memberTypeId === id
        ? { ...m, memberTypeName: data.name, canCredit: data.canCredit, updatedAt: now() }
        : m,
    ),
  );

  return updated;
}

export async function deleteMemberType(id: string): Promise<void> {
  const inUse = members.some((m) => m.memberTypeId === id);
  if (inUse) throw new Error("Tipe member masih digunakan oleh member aktif");
  setAll(
    memberTypes,
    memberTypes.filter((t) => t.id !== id),
  );
}

// ── Members ───────────────────────────────────────────────────────────────────

export async function getMembers(filters?: {
  memberTypeId?: string;
  status?: "active" | "inactive";
}): Promise<Member[]> {
  let result = [...members];
  if (filters?.memberTypeId) result = result.filter((m) => m.memberTypeId === filters.memberTypeId);
  if (filters?.status) result = result.filter((m) => m.status === filters.status);
  return result;
}

export async function getMemberById(id: string): Promise<Member> {
  const member = members.find((m) => m.id === id);
  if (!member) throw new Error("Member tidak ditemukan");
  return { ...member };
}

export async function createMember(data: MemberFormValues): Promise<Member> {
  const type = memberTypes.find((t) => t.id === data.memberTypeId);
  if (!type) throw new Error("Tipe member tidak ditemukan");

  const created: Member = {
    id: uuid(),
    name: data.name,
    phone: data.phone,
    email: data.email,
    address: data.address,
    memberTypeId: type.id,
    memberTypeName: type.name,
    canCredit: type.canCredit,
    totalDebt: 0,
    status: data.status,
    createdAt: now(),
    updatedAt: now(),
  };
  setAll(members, [...members, created]);
  return created;
}

export async function updateMember(id: string, data: MemberFormValues): Promise<Member> {
  const idx = members.findIndex((m) => m.id === id);
  if (idx === -1) throw new Error("Member tidak ditemukan");

  const type = memberTypes.find((t) => t.id === data.memberTypeId);
  if (!type) throw new Error("Tipe member tidak ditemukan");

  const updated: Member = {
    ...members[idx],
    name: data.name,
    phone: data.phone,
    email: data.email,
    address: data.address,
    memberTypeId: type.id,
    memberTypeName: type.name,
    canCredit: type.canCredit,
    status: data.status,
    updatedAt: now(),
  };
  setAll(
    members,
    members.map((m) => (m.id === id ? updated : m)),
  );
  return updated;
}

export async function deleteMember(id: string): Promise<void> {
  const member = members.find((m) => m.id === id);
  if (!member) throw new Error("Member tidak ditemukan");
  if (member.totalDebt > 0) throw new Error("Member masih memiliki piutang aktif");
  setAll(
    members,
    members.filter((m) => m.id !== id),
  );
}

// Internal: dipakai oleh debtor.ts untuk update totalDebt
export async function _updateMemberDebt(memberId: string, delta: number): Promise<void> {
  setAll(
    members,
    members.map((m) =>
      m.id === memberId
        ? { ...m, totalDebt: Math.max(0, m.totalDebt + delta), updatedAt: now() }
        : m,
    ),
  );
}
