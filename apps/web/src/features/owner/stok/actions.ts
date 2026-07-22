"use server";

import { revalidatePath } from "next/cache";
import type { StockOpname } from "@kasirmu/types";
import type { StockInItem, StockOutItem } from "./types";
import { serverApiSend } from "@/server/server-client";

const SCREEN_PATH = "/owner/produk";

export async function stockInAction(payload: {
  outletId: string;
  items: StockInItem[];
  note?: string;
}): Promise<void> {
  const resp = await serverApiSend("/api/stock/in", "POST", payload);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function stockOutAction(payload: {
  outletId: string;
  items: StockOutItem[];
  note?: string;
}): Promise<void> {
  const resp = await serverApiSend("/api/stock/out", "POST", payload);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function submitOpnameAction(opname: StockOpname): Promise<StockOpname> {
  const resp = await serverApiSend<StockOpname>("/api/stock/opname", "POST", opname);
  if (!resp.success || !resp.data) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
  return resp.data;
}
