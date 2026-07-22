"use server";

import { revalidatePath } from "next/cache";
import type { ExpenseFormValues, OtherIncomeFormValues } from "./types";
import { serverApiSend } from "@/server/server-client";

const SCREEN_PATH = "/owner/keuangan";

export async function createExpenseAction(values: ExpenseFormValues): Promise<void> {
  const resp = await serverApiSend("/api/finance/expenses", "POST", values);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function updateExpenseAction(
  id: string,
  values: Partial<ExpenseFormValues>,
): Promise<void> {
  const resp = await serverApiSend(`/api/finance/expenses/${id}`, "PUT", values);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function deleteExpenseAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/finance/expenses/${id}`, "DELETE");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function createIncomeAction(values: OtherIncomeFormValues): Promise<void> {
  const resp = await serverApiSend("/api/finance/incomes", "POST", values);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function updateIncomeAction(
  id: string,
  values: Partial<OtherIncomeFormValues>,
): Promise<void> {
  const resp = await serverApiSend(`/api/finance/incomes/${id}`, "PUT", values);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function deleteIncomeAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/finance/incomes/${id}`, "DELETE");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}
