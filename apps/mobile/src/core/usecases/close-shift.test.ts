import { describe, expect, it } from "vitest";
import { closeShift, type CloseShiftDeps } from "./close-shift";
import { fakeShiftPersistence, fakeSync } from "./fakes";

const setup = (online = true): CloseShiftDeps => ({
  shift: fakeShiftPersistence(),
  sync: fakeSync(online),
});

describe("closeShift", () => {
  it("menghapus shift perangkat dan mengantre rekonsiliasi kas", () => {
    const d = setup();
    closeShift(d, { shiftId: "S1", kasAkhir: 500_000, keterangan: "selisih kecil" });

    expect(d.shift.clear).toHaveBeenCalledTimes(1);
    expect(d.sync.enqueue).toHaveBeenCalledWith("shift.close", "S1", {
      id: "S1",
      kasAkhir: 500_000,
      keterangan: "selisih kecil",
    });
    expect(d.sync.push).toHaveBeenCalledTimes(1);
  });

  it("memakai id shift sebagai idempotencyKey — retry tak menutup dua kali", () => {
    const sync = fakeSync();
    const d: CloseShiftDeps = { shift: fakeShiftPersistence(), sync };
    closeShift(d, { shiftId: "S1", kasAkhir: 100 });
    closeShift(d, { shiftId: "S1", kasAkhir: 100 });

    const keys = sync.enqueue.mock.calls.map((c) => c[1]);
    expect(keys).toEqual(["S1", "S1"]); // kunci sama → server men-dedup
  });

  it("tanpa shift aktif: tetap bersihkan perangkat, tapi tak mengantre apa pun", () => {
    const d = setup();
    closeShift(d, { shiftId: null, kasAkhir: 0 });

    expect(d.shift.clear).toHaveBeenCalledTimes(1);
    expect(d.sync.enqueue).not.toHaveBeenCalled();
    expect(d.sync.push).not.toHaveBeenCalled();
  });

  it("offline: tetap mengantre, tapi tidak push", () => {
    const d = setup(false);
    closeShift(d, { shiftId: "S1", kasAkhir: 250_000 });

    expect(d.sync.enqueue).toHaveBeenCalledTimes(1);
    expect(d.sync.push).not.toHaveBeenCalled();
  });
});
