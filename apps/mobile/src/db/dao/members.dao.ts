import { eq, sql } from "drizzle-orm";
import type { Member } from "@kasirmu/types";
import type { MemberPort } from "@/src/core/ports";
import { db } from "../client";
import { members, memberTypes, type MemberRow, type MemberTypeRow } from "../schema";

/**
 * View member POS mobile = baris cache (tabel). `clientMemberId` device-local (offline);
 * tanpa audit (createdAt/updatedAt) yang hanya dipakai layar manajemen web. Lihat docs/domain-layering.md.
 */
export type MemberView = MemberRow;
export type MemberTypeView = MemberTypeRow;

export const toMember = (r: MemberRow): MemberView => r;

function getById(id: string): MemberView | null {
  return db.select().from(members).where(eq(members.id, id)).get() ?? null;
}

function insert(member: MemberView): void {
  db.insert(members).values(member).run();
}

function update(member: MemberView): void {
  db.update(members).set(member).where(eq(members.id, member.id)).run();
}

function remove(id: string): void {
  db.delete(members).where(eq(members.id, id)).run();
}

/** Tambah/kurangi saldo hutang member (clamp ≥ 0). */
function adjustDebt(memberId: string, delta: number): void {
  db.update(members)
    .set({ totalDebt: sql`MAX(0, ${members.totalDebt} + ${delta})` })
    .where(eq(members.id, memberId))
    .run();
}

function getType(id: string): MemberTypeView | null {
  return db.select().from(memberTypes).where(eq(memberTypes.id, id)).get() ?? null;
}

/** Upsert member hasil pull sync: base Member (BE) → baris cache mobile. */
function upsertMany(list: Member[]): void {
  for (const m of list) {
    const row: MemberRow = {
      id: m.id,
      clientMemberId: null,
      name: m.name,
      phone: m.phone,
      email: m.email ?? "",
      address: m.address ?? "",
      memberTypeId: m.memberTypeId,
      memberTypeName: m.memberTypeName,
      canCredit: m.canCredit,
      status: m.status,
      totalDebt: m.totalDebt,
    };
    db.insert(members).values(row).onConflictDoUpdate({ target: members.id, set: row }).run();
  }
}

export const membersDao = {
  getById,
  insert,
  update,
  remove,
  adjustDebt,
  getType,
  upsertMany,
} satisfies MemberPort & Record<string, unknown>;
