import { vi } from "vitest";
import type { DebtRecord, Product, TaxConfig } from "@kasirmu/types";
import type {
  CatalogPort,
  ClockPort,
  DebtPort,
  DocSequencePort,
  IdPort,
  MemberPort,
  ShiftPersistencePort,
  SyncPort,
} from "../ports";
import type { CartLine, PosActor } from "../types";

/** Adapter palsu untuk test usecase — tanpa SQLite/HTTP/React. */

export const NO_TAX: TaxConfig = {
  ppnEnabled: false,
  ppnMode: "percentage",
  ppnRate: 0,
  ppnAmount: 0,
  ppnIncluded: false,
};

export function makeProduct(over: Partial<Product> = {}): Product {
  return {
    id: "P1",
    name: "Kopi",
    categoryId: "C1",
    categoryName: "Minuman",
    unit: "pcs",
    baseUomId: "U1",
    status: "active",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    variants: [
      {
        id: "V1",
        name: "",
        sku: "SKU1",
        hargaJual: 15_000,
        hargaBeli: 10_000,
        stokMinimum: 1,
        barcodes: [],
        wholesalePrices: [],
      },
    ],
    uomConversions: [],
    ...over,
  };
}

export function makeLine(over: Partial<CartLine> = {}): CartLine {
  return {
    lineId: "P1::V1::-",
    productId: "P1",
    name: "Kopi",
    image: null,
    variantId: "V1",
    uomConversionId: null,
    note: "",
    qty: 2,
    unitPrice: 15_000,
    hargaBeli: 10_000,
    subtotal: 30_000,
    ...over,
  };
}

export const ACTOR: PosActor = {
  userId: "K1",
  userName: "Rina",
  outletId: "O1",
  outletName: "Toko Pusat",
  shiftId: "S1",
};

/**
 * Catatan pola: kesesuaian port diperiksa lewat pernyataan `satisfies` TERPISAH,
 * bukan pada literal yang dikembalikan — `satisfies` pada literal akan melebarkan
 * tipe `vi.fn()` sehingga `.mock.calls` hilang di test.
 */
export function fakeCatalog(products: Product[] = [makeProduct()]) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const port = {
    getTax: vi.fn((): TaxConfig => NO_TAX),
    getById: vi.fn((id: string) => byId.get(id) ?? null),
    adjustStock: vi.fn<(variantId: string, delta: number) => void>(),
  };
  port satisfies CatalogPort;
  return port;
}

export const fakeTransactions = () => ({ insert: vi.fn() });

export function fakeDebt(over: Partial<DebtPort> = {}): DebtPort {
  return {
    addCreditDebt: vi.fn(
      (memberId, amount, dueDate, note): DebtRecord => ({
        id: "D1",
        memberId,
        memberName: "Budi",
        type: "debt",
        amount,
        outstanding: amount,
        status: "open",
        dueDate,
        note,
        createdAt: "2026-07-28T00:00:00.000Z",
      }),
    ),
    payDebt: vi.fn(() => ({ ok: false as const, error: "tak dipakai" })),
    ...over,
  };
}

export const fakeMembers = (tenorDays = 0): MemberPort => ({
  getType: vi.fn(() => ({ tenorDays })),
});

export const fakeDocSeq = (code = "TRX-01-20260728-001"): DocSequencePort => ({
  nextDocCode: vi.fn(() => code),
});

export const fakeShiftPersistence = (): ShiftPersistencePort => ({ clear: vi.fn() });

export function fakeSync(online = true) {
  const port = {
    enqueue: vi.fn<(kind: string, idempotencyKey: string, payload: unknown) => void>(),
    isOnline: vi.fn(() => online),
    push: vi.fn<() => void>(),
  };
  port satisfies SyncPort;
  return port;
}

/** Jam beku — bikin `createdAt`, kode dokumen, dan jatuh tempo deterministik. */
export const frozenClock = (iso = "2026-07-28T10:00:00.000Z"): ClockPort => ({
  now: () => new Date(iso),
});

/** Id berurutan: id-1, id-2, … */
export function seqId(): IdPort {
  let n = 0;
  return { uuid: () => `id-${++n}` };
}
