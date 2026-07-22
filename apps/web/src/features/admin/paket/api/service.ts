import "server-only";
import type { FeatureDefinition, Paket, PaketStats, PaketUpsertInput } from "@kasirmu/types";
import { MOCK_FEATURE_CATALOGUE, MOCK_PAKETS } from "./_mock/paket";
import { mockStore, setAll } from "@/server/mock-store";

const store = mockStore("admin:paket", () => ({ pakets: [...MOCK_PAKETS] }));
const pakets = store.pakets;
const featureCatalogue: FeatureDefinition[] = [...MOCK_FEATURE_CATALOGUE];

export async function getPakets(): Promise<Paket[]> {
  return pakets;
}

export async function getPaketById(id: string): Promise<Paket | null> {
  return pakets.find((p) => p.id === id) ?? null;
}

export async function getFeatureCatalogue(): Promise<FeatureDefinition[]> {
  return featureCatalogue;
}

export async function getPaketStats(): Promise<PaketStats> {
  const totalSubscribers = pakets.reduce((s, p) => s + p.subscriberCount, 0);
  const mrrTotal = pakets.reduce((s, p) => s + p.priceMonthly * p.subscriberCount, 0);
  const mostPopular = [...pakets].sort((a, b) => b.subscriberCount - a.subscriberCount)[0];
  return {
    totalPakets: pakets.length,
    totalSubscribers,
    mrrTotal,
    mostPopularId: mostPopular?.id ?? "",
  };
}

export async function upsertPaket(input: PaketUpsertInput): Promise<Paket> {
  if (input.id) {
    const idx = pakets.findIndex((p) => p.id === input.id);
    if (idx !== -1) {
      // Preserve existing code (candidate key) unless explicitly provided.
      const updated: Paket = {
        ...pakets[idx],
        ...input,
        id: input.id,
        code: input.code ?? pakets[idx].code,
      };
      setAll(
        pakets,
        pakets.map((p) => (p.id === input.id ? updated : p)),
      );
      return updated;
    }
  }
  const id = crypto.randomUUID();
  const code = input.code ?? `PKG-${input.tier.toUpperCase()}`;
  const created: Paket = {
    ...(input as Omit<Paket, "subscriberCount" | "id" | "code">),
    id,
    code,
    subscriberCount: 0,
  };
  setAll(pakets, [...pakets, created]);
  return created;
}

export async function deletePaket(id: string): Promise<boolean> {
  const before = pakets.length;
  setAll(
    pakets,
    pakets.filter((p) => p.id !== id),
  );
  return pakets.length < before;
}
