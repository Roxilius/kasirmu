import { describe, expect, it, vi } from "vitest";
import type { DebtRecord } from "@kasirmu/types";
import { payDebt, type PayDebtDeps } from "./pay-debt";
import { fakeDebt, fakeSync } from "./fakes";

const paymentRecord: DebtRecord = {
  id: "PAY1",
  memberId: "M1",
  memberName: "Budi",
  type: "payment",
  amount: 50_000,
  method: "tunai",
  allocations: [{ debtRecordId: "D1", amount: 50_000 }],
  createdAt: "2026-07-28T10:00:00.000Z",
};

function setup(ok: boolean, online = true): PayDebtDeps {
  return {
    debt: fakeDebt({
      payDebt: vi.fn(() =>
        ok
          ? {
              ok: true as const,
              allocations: paymentRecord.allocations!,
              memberTotalDebtAfter: 0,
              record: paymentRecord,
            }
          : { ok: false as const, error: "Tidak ada piutang terbuka" },
      ),
    }),
    sync: fakeSync(online),
  };
}

describe("payDebt", () => {
  it("meneruskan argumen ke lapisan piutang", () => {
    const d = setup(true);
    payDebt(d, { memberId: "M1", amount: 50_000, method: "transfer", targetIds: ["D1"] });

    expect(d.debt.payDebt).toHaveBeenCalledWith("M1", 50_000, "transfer", ["D1"]);
  });

  it("mengantre record pembayaran dengan id-nya sebagai idempotencyKey", () => {
    const d = setup(true);
    const r = payDebt(d, { memberId: "M1", amount: 50_000 });

    expect(r.ok).toBe(true);
    expect(d.sync.enqueue).toHaveBeenCalledWith("debt.create", "PAY1", paymentRecord);
    expect(d.sync.push).toHaveBeenCalledTimes(1);
  });

  // Regresi: alokasi gagal tak boleh meninggalkan antrian palsu di outbox.
  it("gagal alokasi: tidak mengantre & tidak push", () => {
    const d = setup(false);
    const r = payDebt(d, { memberId: "M1", amount: 0 });

    expect(r).toEqual({ ok: false, error: "Tidak ada piutang terbuka" });
    expect(d.sync.enqueue).not.toHaveBeenCalled();
    expect(d.sync.push).not.toHaveBeenCalled();
  });

  it("offline: tetap mengantre, tapi tidak push", () => {
    const d = setup(true, false);
    payDebt(d, { memberId: "M1", amount: 50_000 });

    expect(d.sync.enqueue).toHaveBeenCalledTimes(1);
    expect(d.sync.push).not.toHaveBeenCalled();
  });
});
