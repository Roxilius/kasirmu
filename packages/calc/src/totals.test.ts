import { describe, expect, it } from "vitest";
import {
  computeTotals,
  kembalian,
  kurangBayar,
  ppnDari,
  type ComputeTotalsOptions,
  type TotalsLine,
  type CartTotals,
} from "./totals";
import { roundRp } from "./money";
import { effectiveUnitPrice } from "./pricing";
import { agingBucket, ageDays } from "./aging";
import fixtures from "../fixtures/totals.fixtures.json";

interface TotalsFixture {
  name: string;
  cart: TotalsLine[];
  options: ComputeTotalsOptions;
  expected: CartTotals;
}

describe("computeTotals — golden fixtures (±Rp0)", () => {
  for (const fx of fixtures as TotalsFixture[]) {
    it(fx.name, () => {
      expect(computeTotals(fx.cart, fx.options)).toEqual(fx.expected);
    });
  }
});

describe("kembalian — maks(0, dibayar − total)", () => {
  it("dibayar > total → selisih", () => {
    expect(kembalian(50000, 36000)).toBe(14000);
  });
  it("dibayar = total → 0", () => {
    expect(kembalian(36000, 36000)).toBe(0);
  });
  it("dibayar < total → 0 (tidak negatif)", () => {
    expect(kembalian(30000, 36000)).toBe(0);
  });
});

describe("kurangBayar — maks(0, total − dibayar)", () => {
  it("dibayar < total → kekurangan", () => {
    expect(kurangBayar(30000, 36000)).toBe(6000);
  });
  it("dibayar = total → 0", () => {
    expect(kurangBayar(36000, 36000)).toBe(0);
  });
  it("dibayar > total → 0 (tidak negatif)", () => {
    expect(kurangBayar(50000, 36000)).toBe(0);
  });
  it("saling eksklusif dengan kembalian — salah satu selalu 0", () => {
    for (const [cash, total] of [
      [30000, 36000],
      [36000, 36000],
      [50000, 36000],
    ] as const) {
      expect(Math.min(kembalian(cash, total), kurangBayar(cash, total))).toBe(0);
    }
  });
});

describe("ppnDari — eksklusif vs inklusif (HALF_UP)", () => {
  it("eksklusif: PPN = base × rate%", () => {
    expect(ppnDari(100_000, 11, false)).toBe(11_000);
  });
  it("inklusif: ekstraksi base × rate/(100+rate)", () => {
    expect(ppnDari(100_000, 11, true)).toBe(9_910); // 100000*11/111 = 9909.9 → 9910
  });
  it("konsisten dengan computeTotals (eksklusif)", () => {
    const t = computeTotals([{ subtotal: 100_000 }], {
      tax: { ppnEnabled: true, ppnIncluded: false, ppnRate: 11 },
    });
    expect(t.tax).toBe(ppnDari(100_000, 11, false));
  });
});

describe("roundRp — HALF_UP", () => {
  it("membulatkan .5 ke atas", () => {
    expect(roundRp(1234.5)).toBe(1235);
    expect(roundRp(0.5)).toBe(1);
    expect(roundRp(9900)).toBe(9900);
  });
});

describe("effectiveUnitPrice (variant-centric)", () => {
  const product = {
    variants: [
      {
        id: "v1",
        hargaJual: 12000,
        hargaBeli: 6000,
        wholesalePrices: [{ minQty: 10, hargaJual: 8000 }],
      },
      { id: "v2", hargaJual: 15000, hargaBeli: 7000, wholesalePrices: [] },
    ],
    uomConversions: [{ id: "u1", factor: 12, hargaJual: 100000, hargaBeli: 60000 }],
  };
  const simple = {
    variants: [{ id: "d", hargaJual: 10000, hargaBeli: 5000, wholesalePrices: [] }],
  };

  it("harga varian terpilih", () => {
    expect(effectiveUnitPrice(product, { variantId: "v2", qty: 1 })).toBe(15000);
  });
  it("produk simpel → varian tunggal tanpa variantId", () => {
    expect(effectiveUnitPrice(simple, { qty: 1 })).toBe(10000);
  });
  it("konversi uom mengalahkan varian", () => {
    expect(effectiveUnitPrice(product, { variantId: "v1", uomConversionId: "u1", qty: 1 })).toBe(
      100000,
    );
  });
  it("tier grosir varian saat qty cukup", () => {
    expect(effectiveUnitPrice(product, { variantId: "v1", qty: 10 })).toBe(8000);
  });
  it("produk null → 0", () => {
    expect(effectiveUnitPrice(null)).toBe(0);
  });
});

describe("aging (now di-inject, deterministik)", () => {
  const now = new Date("2026-06-11T00:00:00.000Z").getTime();
  it("ageDays", () => {
    expect(ageDays("2026-06-01T00:00:00.000Z", now)).toBe(10);
  });
  it("agingBucket", () => {
    expect(agingBucket("2026-06-09T00:00:00.000Z", now)).toBe("0-7");
    expect(agingBucket("2026-06-01T00:00:00.000Z", now)).toBe("8-14");
    expect(agingBucket("2026-05-20T00:00:00.000Z", now)).toBe("15-30");
    expect(agingBucket("2026-04-01T00:00:00.000Z", now)).toBe("30+");
  });
});
