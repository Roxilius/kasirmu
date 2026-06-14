"use server";

import { revalidatePath } from "next/cache";
import type { ProductInput } from "./types";
import { serverApiGet, serverApiSend } from "@/server/server-client";

const SCREEN_PATH = "/owner/produk";

/** Generate SKU unik dari nama produk (komputasi server, scan SKU existing). */
export async function generateSkuAction(name: string): Promise<string> {
  const data = await serverApiGet<{ sku: string }>(
    `/api/products/generate-sku?name=${encodeURIComponent(name)}`,
  );
  return data?.sku ?? "";
}

// ── Produk ──────────────────────────────────────────────────────────

export async function createProductAction(input: ProductInput): Promise<void> {
  const resp = await serverApiSend("/api/products", "POST", input);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function updateProductAction(id: string, input: ProductInput): Promise<void> {
  const resp = await serverApiSend(`/api/products/${id}`, "PUT", input);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function deleteProductAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/products/${id}`, "DELETE");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

// ── Kategori ────────────────────────────────────────────────────────

export async function createCategoryAction(name: string): Promise<void> {
  const resp = await serverApiSend("/api/categories", "POST", { name });
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function updateCategoryAction(id: string, name: string): Promise<void> {
  const resp = await serverApiSend(`/api/categories/${id}`, "PUT", { name });
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function deleteCategoryAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/categories/${id}`, "DELETE");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

// ── UOM (satuan) ────────────────────────────────────────────────────

export async function createUomAction(name: string): Promise<void> {
  const resp = await serverApiSend("/api/uom", "POST", { name });
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function updateUomAction(id: string, name: string): Promise<void> {
  const resp = await serverApiSend(`/api/uom/${id}`, "PUT", { name });
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function deleteUomAction(id: string): Promise<void> {
  const resp = await serverApiSend(`/api/uom/${id}`, "DELETE");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}
