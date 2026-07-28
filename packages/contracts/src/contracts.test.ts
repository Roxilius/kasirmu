import { describe, expect, it } from "vitest";
import { z } from "zod";
import { apiResponseSchema, parseApiResponse } from "./common";
import { createTransactionRequestSchema } from "./transaction";
import {
  authUserSchema,
  loginRequestSchema,
  refreshRequestSchema,
  refreshResponseSchema,
} from "./auth";
import {
  openShiftRequestSchema,
  terminalClaimRequestSchema,
  terminalResponseSchema,
} from "./kasir";

describe("apiResponseSchema", () => {
  it("memvalidasi envelope sukses", () => {
    const raw = {
      success: true,
      message: "ok",
      data: { id: "x" },
      errors: null,
      timestamp: "2026-06-11T00:00:00.000Z",
      path: "/api/x",
      status: 200,
    };
    const parsed = parseApiResponse(z.object({ id: z.string() }), raw);
    expect(parsed.data?.id).toBe("x");
  });

  it("menolak envelope tak valid", () => {
    expect(() => apiResponseSchema(z.string()).parse({ success: "yes" })).toThrow();
  });
});

describe("loginRequestSchema", () => {
  it("menolak email tak valid", () => {
    expect(
      loginRequestSchema.safeParse({ email: "x", password: "p", platform: "web" }).success,
    ).toBe(false);
  });
});

describe("authUserSchema — sesi mobile (API_CONTRACT §Auth)", () => {
  const base = {
    id: "k1",
    name: "Rina",
    email: "rina@kasirmu.id",
    permissions: {
      canCancel: true,
      canDiscount: true,
      canViewShiftReport: true,
      canViewCostPrice: false,
      canManageMembers: true,
    },
    outlets: [],
  };

  it("menerima role KASIR", () => {
    expect(authUserSchema.safeParse({ ...base, role: "KASIR" }).success).toBe(true);
  });

  // Sesi ini hanya dipakai mobile; BE membalas 403 bila role lain login di mobile,
  // jadi OWNER/SUPER_ADMIN tak boleh lolos parse di boundary.
  it("menolak role selain KASIR", () => {
    expect(authUserSchema.safeParse({ ...base, role: "OWNER" }).success).toBe(false);
    expect(authUserSchema.safeParse({ ...base, role: "SUPER_ADMIN" }).success).toBe(false);
  });
});

describe("refresh schemas (mobile, SDD-MOBILE §9.1)", () => {
  it("request: refreshToken wajib non-kosong", () => {
    expect(refreshRequestSchema.safeParse({ refreshToken: "rt-abc" }).success).toBe(true);
    expect(refreshRequestSchema.safeParse({ refreshToken: "" }).success).toBe(false);
    expect(refreshRequestSchema.safeParse({}).success).toBe(false);
  });

  it("response: butuh pasangan accessToken + refreshToken; *ExpiresIn opsional", () => {
    expect(refreshResponseSchema.safeParse({ accessToken: "at", refreshToken: "rt" }).success).toBe(
      true,
    );
    // Bentuk penuh sesuai API_CONTRACT.md (ExpiresIn dalam detik).
    expect(
      refreshResponseSchema.safeParse({
        accessToken: "at",
        refreshToken: "rt",
        accessTokenExpiresIn: 300,
        refreshTokenExpiresIn: 604800,
      }).success,
    ).toBe(true);
    expect(refreshResponseSchema.safeParse({ accessToken: "at" }).success).toBe(false);
  });
});

describe("createTransactionRequestSchema", () => {
  it("menolak keranjang kosong", () => {
    const r = createTransactionRequestSchema.safeParse({
      outletId: "00000000-0000-0000-0000-000000000000",
      shiftId: "00000000-0000-0000-0000-000000000000",
      method: "tunai",
      items: [],
      subtotal: 0,
      discount: 0,
      tax: 0,
      total: 0,
      idempotencyKey: "00000000-0000-0000-0000-000000000000",
    });
    expect(r.success).toBe(false);
  });

  it("mewajibkan `code` (device-authoritative) pada payload valid", () => {
    const base = {
      clientTxnId: "00000000-0000-0000-0000-000000000000",
      outletId: "o1",
      shiftId: "s1",
      method: "tunai" as const,
      credit: false,
      items: [
        {
          productId: "p1",
          productName: "Produk",
          variantId: "v1",
          qty: 1,
          unit: "pcs",
          hargaJual: 1000,
          subtotal: 1000,
        },
      ],
      subtotal: 1000,
      discount: 0,
      tax: 0,
      total: 1000,
    };
    expect(createTransactionRequestSchema.safeParse(base).success).toBe(false); // tanpa code
    expect(
      createTransactionRequestSchema.safeParse({ ...base, code: "TRX-01-20260616-001" }).success,
    ).toBe(true);
  });
});

describe("terminal schemas", () => {
  it("claim: butuh outletId + deviceFingerprint; label opsional", () => {
    expect(
      terminalClaimRequestSchema.safeParse({ outletId: "o1", deviceFingerprint: "fp" }).success,
    ).toBe(true);
    expect(terminalClaimRequestSchema.safeParse({ outletId: "o1" }).success).toBe(false);
  });

  it("response: memvalidasi terminal dengan code", () => {
    const r = terminalResponseSchema.safeParse({
      id: "t1",
      outletId: "o1",
      code: "01",
      deviceFingerprint: "fp",
    });
    expect(r.success).toBe(true);
  });
});

describe("openShiftRequestSchema", () => {
  it("mewajibkan `code` shift device-authoritative", () => {
    const base = { outletId: "o1", kasAwal: 200000 };
    expect(openShiftRequestSchema.safeParse(base).success).toBe(false);
    expect(openShiftRequestSchema.safeParse({ ...base, code: "SH-01-160626-001" }).success).toBe(
      true,
    );
  });
});
