import "server-only";
import type { Outlet } from "@kasirmu/types";
import type { OutletStats } from "../types";
import { MOCK_OUTLETS } from "./_mock/outlet";
import { mockStore, setAll } from "@/server/mock-store";

const store = mockStore("owner:outlet", () => ({ outlets: [...MOCK_OUTLETS] }));
const outlets = store.outlets;

export async function getOutlets(): Promise<Outlet[]> {
  return outlets;
}

/** Daftar outlet, urut: aktif dulu, terkunci terakhir. */
export async function queryOutlets(): Promise<Outlet[]> {
  return [...outlets].sort(
    (a, b) => (a.status === "locked" ? 1 : 0) - (b.status === "locked" ? 1 : 0),
  );
}

export async function getOutletStats(): Promise<OutletStats> {
  return {
    total: outlets.length,
    activeCount: outlets.filter((o) => o.status !== "locked").length,
    lockedCount: outlets.filter((o) => o.status === "locked").length,
  };
}

export async function getOutletById(id: string): Promise<Outlet | null> {
  return outlets.find((o) => o.id === id) ?? null;
}

export async function createOutlet(
  data: Omit<Outlet, "id" | "createdAt" | "updatedAt">,
): Promise<Outlet> {
  const now = new Date().toISOString();
  const outlet: Outlet = { ...data, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
  setAll(outlets, [...outlets, outlet]);
  return outlet;
}

export async function updateOutlet(
  id: string,
  data: Partial<Omit<Outlet, "id" | "createdAt">>,
): Promise<Outlet | null> {
  const idx = outlets.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  const updated: Outlet = { ...outlets[idx], ...data, updatedAt: new Date().toISOString() };
  setAll(
    outlets,
    outlets.map((o) => (o.id === id ? updated : o)),
  );
  return updated;
}

export async function deleteOutlet(id: string): Promise<boolean> {
  const before = outlets.length;
  setAll(
    outlets,
    outlets.filter((o) => o.id !== id),
  );
  return outlets.length < before;
}
