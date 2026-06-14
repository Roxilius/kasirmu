import { describe, expect, it } from "vitest";
import { z } from "zod";
import { apiResponseSchema, parseApiResponse } from "./common";
import { createTransactionRequestSchema } from "./transaction";
import { loginRequestSchema } from "./auth";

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
    expect(loginRequestSchema.safeParse({ email: "x", password: "p", platform: "web" }).success).toBe(
      false,
    );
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
});
