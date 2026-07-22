import "server-only";
import { COLORS } from "@/shared/lib/theme";
import type { Kasir } from "@kasirmu/types";
import type { KasirStats, KasirOption } from "../types";
import { MOCK_KASIRS } from "./_mock/kasir";
import { mockStore, setAll } from "@/server/mock-store";

const AVATAR_COLORS = [
  COLORS.green100,
  COLORS.amber100,
  COLORS.indigo100,
  COLORS.pink100,
  COLORS.red100,
  COLORS.blue100,
];

const store = mockStore("owner:kasir", () => ({ kasirs: [...MOCK_KASIRS] }));
const kasirs = store.kasirs;

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

function pickColor(id: string) {
  const idx = id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[idx % AVATAR_COLORS.length];
}

export async function getKasirs(): Promise<Kasir[]> {
  return kasirs;
}

export async function getKasirStats(): Promise<KasirStats> {
  return {
    total: kasirs.length,
    activeCount: kasirs.filter((k) => k.status === "active").length,
  };
}

/** Opsi ringkas untuk dropdown filter (tanpa password/permission). */
export async function getKasirOptions(): Promise<KasirOption[]> {
  return kasirs.map((k) => ({ id: k.id, name: k.name }));
}

export async function getKasirById(id: string): Promise<Kasir | null> {
  return kasirs.find((k) => k.id === id) ?? null;
}

export async function createKasir(
  data: Omit<Kasir, "id" | "avatar" | "avatarBg" | "createdAt" | "updatedAt">,
): Promise<Kasir> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const kasir: Kasir = {
    ...data,
    id,
    avatar: initials(data.name),
    avatarBg: pickColor(id),
    createdAt: now,
    updatedAt: now,
  };
  setAll(kasirs, [...kasirs, kasir]);
  return kasir;
}

export async function updateKasir(
  id: string,
  data: Partial<Omit<Kasir, "id" | "createdAt">>,
): Promise<Kasir | null> {
  const idx = kasirs.findIndex((k) => k.id === id);
  if (idx === -1) return null;
  const updated: Kasir = {
    ...kasirs[idx],
    ...data,
    avatar: data.name ? initials(data.name) : kasirs[idx].avatar,
    updatedAt: new Date().toISOString(),
  };
  setAll(
    kasirs,
    kasirs.map((k) => (k.id === id ? updated : k)),
  );
  return updated;
}

export async function deleteKasir(id: string): Promise<boolean> {
  const before = kasirs.length;
  setAll(
    kasirs,
    kasirs.filter((k) => k.id !== id),
  );
  return kasirs.length < before;
}
