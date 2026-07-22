"use server";

import { revalidatePath } from "next/cache";
import type { MemberFormValues, MemberTypeFormValues } from "./types";
import { serverApiSend } from "@/server/server-client";

const SCREEN_PATH = "/owner/member";

// Hasil dikembalikan (bukan throw) agar pesan validasi tidak ter-redaksi di production.

export async function createMemberTypeAction(
  values: MemberTypeFormValues,
): Promise<{ ok: boolean; error?: string }> {
  const resp = await serverApiSend("/api/member-types", "POST", values);
  if (!resp.success) return { ok: false, error: resp.message };
  revalidatePath(SCREEN_PATH);
  return { ok: true };
}

export async function updateMemberTypeAction(
  id: string,
  values: MemberTypeFormValues,
): Promise<{ ok: boolean; error?: string }> {
  const resp = await serverApiSend(`/api/member-types/${id}`, "PUT", values);
  if (!resp.success) return { ok: false, error: resp.message };
  revalidatePath(SCREEN_PATH);
  return { ok: true };
}

export async function deleteMemberTypeAction(id: string): Promise<{ ok: boolean; error?: string }> {
  const resp = await serverApiSend(`/api/member-types/${id}`, "DELETE");
  if (!resp.success) return { ok: false, error: resp.message };
  revalidatePath(SCREEN_PATH);
  return { ok: true };
}

export async function createMemberAction(
  values: MemberFormValues,
): Promise<{ ok: boolean; error?: string }> {
  const resp = await serverApiSend("/api/members", "POST", values);
  if (!resp.success) return { ok: false, error: resp.message };
  revalidatePath(SCREEN_PATH);
  return { ok: true };
}

export async function updateMemberAction(
  id: string,
  values: MemberFormValues,
): Promise<{ ok: boolean; error?: string }> {
  const resp = await serverApiSend(`/api/members/${id}`, "PUT", values);
  if (!resp.success) return { ok: false, error: resp.message };
  revalidatePath(SCREEN_PATH);
  return { ok: true };
}

export async function deleteMemberAction(id: string): Promise<{ ok: boolean; error?: string }> {
  const resp = await serverApiSend(`/api/members/${id}`, "DELETE");
  if (!resp.success) return { ok: false, error: resp.message };
  revalidatePath(SCREEN_PATH);
  return { ok: true };
}
