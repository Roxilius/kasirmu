import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import type { MemberStatus } from "@kasirmu/types";

export const memberTypes = sqliteTable("member_types", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  canCredit: integer("can_credit", { mode: "boolean" }).notNull(),
  tenorDays: integer("tenor_days").notNull(),
});

export const members = sqliteTable("members", {
  id: text("id").primaryKey(),
  clientMemberId: text("client_member_id"),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  address: text("address").notNull(),
  memberTypeId: text("member_type_id").notNull(),
  memberTypeName: text("member_type_name").notNull(),
  canCredit: integer("can_credit", { mode: "boolean" }).notNull(),
  status: text("status").$type<MemberStatus>().notNull(),
  totalDebt: integer("total_debt").notNull(),
});

export type MemberRow = typeof members.$inferSelect;
export type MemberTypeRow = typeof memberTypes.$inferSelect;
