import { describe, expect, it } from "vitest";
import {
  processPayment,
  type ProcessPaymentDeps,
  type ProcessPaymentInput,
} from "./process-payment";
import {
  ACTOR,
  fakeCatalog,
  fakeDebt,
  fakeDocSeq,
  fakeMembers,
  fakeSync,
  fakeTransactions,
  frozenClock,
  makeLine,
  makeProduct,
  seqId,
} from "./fakes";

function setup(over: Partial<ProcessPaymentDeps> = {}) {
  const deps: ProcessPaymentDeps = {
    catalog: fakeCatalog(),
    transactions: fakeTransactions(),
    debt: fakeDebt(),
    members: fakeMembers(30),
    docSeq: fakeDocSeq(),
    sync: fakeSync(),
    clock: frozenClock(),
    id: seqId(),
    ...over,
  };
  const input: ProcessPaymentInput = {
    cart: [makeLine()],
    method: "tunai",
    cashReceived: 50_000,
    discountConfig: null,
    manualDiscount: null,
    member: null,
    isCredit: false,
    actor: ACTOR,
  };
  return { deps, input };
}

describe("processPayment — transaksi tunai", () => {
  it("menghitung total & kembalian, lalu menulis transaksi lokal", () => {
    const { deps, input } = setup();
    const tx = processPayment(deps, input);

    expect(tx.total).toBe(30_000);
    expect(tx.change).toBe(20_000); // 50.000 − 30.000
    expect(tx.cashReceived).toBe(50_000);
    expect(tx.status).toBe("completed");
    expect(deps.transactions.insert).toHaveBeenCalledWith(tx);
  });

  it("memakai jam & id yang disuntik (deterministik)", () => {
    const { deps, input } = setup();
    const tx = processPayment(deps, input);

    expect(tx.id).toBe("id-1");
    expect(tx.clientTxnId).toBe("id-1");
    expect(tx.createdAt).toBe("2026-07-28T10:00:00.000Z");
    expect(deps.docSeq.nextDocCode).toHaveBeenCalledWith("TRX", "transaction", "20260728");
  });

  it("mencatat identitas kasir/outlet/shift dari actor", () => {
    const { deps, input } = setup();
    const tx = processPayment(deps, input);

    expect(tx.kasirId).toBe("K1");
    expect(tx.outletId).toBe("O1");
    expect(tx.shiftId).toBe("S1");
    expect(tx.memberName).toBe("Umum");
  });

  it("tidak menyimpan cashReceived/kembalian untuk metode non-tunai", () => {
    const { deps, input } = setup();
    const tx = processPayment(deps, { ...input, method: "qris" });

    expect(tx.cashReceived).toBeUndefined();
    expect(tx.change).toBe(0);
  });
});

describe("processPayment — stok", () => {
  it("mengurangi stok varian sebanyak qty", () => {
    const { deps, input } = setup();
    processPayment(deps, input);
    expect(deps.catalog.adjustStock).toHaveBeenCalledWith("V1", -2);
  });

  it("mengalikan factor saat memakai satuan konversi", () => {
    const product = makeProduct({
      uomConversions: [{ id: "UC1", name: "dus", factor: 12, hargaJual: 150_000, hargaBeli: 0 }],
    });
    const { deps, input } = setup({ catalog: fakeCatalog([product]) });
    processPayment(deps, {
      ...input,
      cart: [makeLine({ uomConversionId: "UC1", qty: 3 })],
    });
    expect(deps.catalog.adjustStock).toHaveBeenCalledWith("V1", -36); // 3 × 12
  });

  it("melewati baris yang produknya tak ditemukan (tanpa melempar)", () => {
    const { deps, input } = setup({ catalog: fakeCatalog([]) });
    expect(() => processPayment(deps, input)).not.toThrow();
    expect(deps.catalog.adjustStock).not.toHaveBeenCalled();
  });
});

describe("processPayment — penjualan kredit", () => {
  const member = { id: "M1", name: "Budi", canCredit: true, memberTypeId: "T1" };

  it("mencatat piutang sesuai tenor tipe member", () => {
    const { deps, input } = setup({ members: fakeMembers(30) });
    processPayment(deps, { ...input, isCredit: true, member });

    // 2026-07-28 + tenor 30 hari = 2026-08-27
    expect(deps.debt.addCreditDebt).toHaveBeenCalledWith(
      "M1",
      30_000,
      "2026-08-27",
      "Transaksi TRX-01-20260728-001",
    );
  });

  it("memakai tenor 0 bila tipe member tak dikenal (tanpa angka fiktif)", () => {
    const { deps, input } = setup({ members: { getType: () => null } });
    processPayment(deps, { ...input, isCredit: true, member });

    expect(deps.debt.addCreditDebt).toHaveBeenCalledWith(
      "M1",
      30_000,
      "2026-07-28",
      expect.any(String),
    );
  });

  it("menolak kredit bila member tak berhak — tetap transaksi biasa", () => {
    const { deps, input } = setup();
    const tx = processPayment(deps, {
      ...input,
      isCredit: true,
      member: { ...member, canCredit: false },
    });

    expect(tx.credit).toBe(false);
    expect(deps.debt.addCreditDebt).not.toHaveBeenCalled();
  });
});

describe("processPayment — outbox", () => {
  it("mengantre transaksi dengan clientTxnId sebagai idempotencyKey", () => {
    const { deps, input } = setup();
    processPayment(deps, input);

    expect(deps.sync.enqueue).toHaveBeenCalledWith(
      "transaction.create",
      "id-1",
      expect.objectContaining({ clientTxnId: "id-1", total: 30_000 }),
    );
  });

  it("mengantre piutang SEBELUM push, agar ikut terkirim di siklus yang sama", () => {
    // Pegang fake konkretnya supaya urutan pemanggilan bisa diperiksa.
    const sync = fakeSync();
    const { deps, input } = setup({ sync });
    processPayment(deps, {
      ...input,
      isCredit: true,
      member: { id: "M1", name: "Budi", canCredit: true, memberTypeId: "T1" },
    });

    const kinds = sync.enqueue.mock.calls.map((c) => c[0]);
    expect(kinds).toEqual(["transaction.create", "debt.create"]);
    expect(sync.push).toHaveBeenCalledTimes(1);
  });

  it("tetap mengantre saat offline, tapi tidak push", () => {
    const { deps, input } = setup({ sync: fakeSync(false) });
    const tx = processPayment(deps, input);

    expect(deps.sync.enqueue).toHaveBeenCalledTimes(1);
    expect(deps.sync.push).not.toHaveBeenCalled();
    expect(tx.synced).toBe(false);
  });
});
