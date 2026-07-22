import "server-only";
import type {
  Owner,
  OwnerStatus,
  PaketName,
  SubscriptionHistoryItem,
  Toko,
  OwnerStats,
  OwnerUpsertInput,
} from "@kasirmu/types";
import { MOCK_OWNERS, MOCK_SUB_HISTORY, MOCK_TOKOS_OF_USER } from "./_mock/owners";
import { mockStore, setAll } from "@/server/mock-store";

const store = mockStore("admin:users", () => ({ owners: [...MOCK_OWNERS] }));
const owners = store.owners;
const tokosMap: Record<string, Toko[]> = { ...MOCK_TOKOS_OF_USER };
const subHistoryMap: Record<string, SubscriptionHistoryItem[]> = { ...MOCK_SUB_HISTORY };

export async function getOwners(): Promise<Owner[]> {
  return owners;
}

export async function getOwnerById(id: string): Promise<Owner | null> {
  return owners.find((o) => o.id === id) ?? null;
}

export async function getTokosByOwnerId(ownerId: string): Promise<Toko[]> {
  return tokosMap[ownerId] ?? [];
}

export async function getSubscriptionHistoryByOwnerId(
  ownerId: string,
): Promise<SubscriptionHistoryItem[]> {
  return subHistoryMap[ownerId] ?? [];
}

export async function getOwnerStats(): Promise<OwnerStats> {
  return {
    total: 376,
    active: 292,
    trial: 84,
    suspendedOrPastDue: 11,
  };
}

// ── Mutations ────────────────────────────────────────────────────

/** MRR bulanan turunan dari paket (status trial selalu 0). */
const PAKET_MRR: Record<PaketName, number> = {
  Starter: 99_000,
  Pro: 249_000,
  "Pro Yearly": 199_000,
};

const ID_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function formatJoined(date: Date): string {
  return `${date.getDate()} ${ID_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function deriveMrr(paket: PaketName, status: OwnerStatus): number {
  if (status === "trial") return 0;
  return PAKET_MRR[paket] ?? 0;
}

export async function upsertOwner(input: OwnerUpsertInput): Promise<Owner> {
  const mrr = deriveMrr(input.paket, input.status);

  if (input.id) {
    const idx = owners.findIndex((o) => o.id === input.id);
    if (idx !== -1) {
      const prev = owners[idx];
      const updated: Owner = {
        ...prev,
        name: input.name,
        email: input.email,
        business: input.business,
        biz_type: input.biz_type,
        city: input.city,
        phone: input.phone,
        paket: input.paket,
        status: input.status,
        nik: input.nik,
        trialEnds: input.trialEnds,
        avatar: initials(input.name),
        mrr,
      };
      setAll(
        owners,
        owners.map((o) => (o.id === input.id ? updated : o)),
      );
      return updated;
    }
  }

  const created: Owner = {
    id: crypto.randomUUID(),
    name: input.name,
    email: input.email,
    business: input.business,
    biz_type: input.biz_type,
    paket: input.paket,
    status: input.status,
    tokos: 0,
    joined: formatJoined(new Date()),
    avatar: initials(input.name),
    city: input.city,
    phone: input.phone,
    mrr,
    nik: input.nik,
    trialEnds: input.trialEnds,
  };
  setAll(owners, [...owners, created]);
  return created;
}

export async function setOwnerStatus(id: string, status: OwnerStatus): Promise<Owner | null> {
  const idx = owners.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  const updated: Owner = { ...owners[idx], status, mrr: deriveMrr(owners[idx].paket, status) };
  setAll(
    owners,
    owners.map((o) => (o.id === id ? updated : o)),
  );
  return updated;
}

function genTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 10; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

/** Demo: Owner tidak menyimpan password, jadi hanya menghasilkan password sementara. */
export async function resetOwnerPassword(id: string): Promise<{ tempPassword: string } | null> {
  const exists = owners.some((o) => o.id === id);
  if (!exists) return null;
  return { tempPassword: genTempPassword() };
}
