/**
 * @kasirmu/mock — DATA seed mock (immutable, pure TS) yang dipakai BERSAMA web & mobile.
 * Hanya DATA + ID; mekanisme (in-memory store web / SQLite mobile) tetap di tiap app.
 * Saat env API_BASE_URL diisi, data ini tak dipakai (sumber = backend).
 */
export * from "./ids";
export * from "./admin";
export * from "./catalog";
export * from "./outlets";
export * from "./members";
export * from "./kasir";
export * from "./users";
export * from "./shift";
export * from "./terminals";
export * from "./stock";
export * from "./promo";
export * from "./settings";
export * from "./midtrans";
export * from "./finance";
export * from "./debt";
export * from "./transactions";
