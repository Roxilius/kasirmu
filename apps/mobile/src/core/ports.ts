import type {
  DebtAllocation,
  DebtRecord,
  ISODate,
  PaymentMethodKey,
  Product,
  Rupiah,
  TaxConfig,
} from "@kasirmu/types";
import type { PosTransaction } from "@/src/shared/types/transaction";

/**
 * Kontrak yang DIMILIKI lapisan usecase dan DIIMPLEMENTASI adapter
 * (`db/dao/*`, `stores/sync`, `adapters/system`). Arahnya sengaja terbalik:
 * `core/` tak pernah mengimpor adapter — adapter yang menyatakan `satisfies`
 * terhadap port ini. Itu yang membuat usecase bisa diuji tanpa SQLite/React.
 */

export interface CatalogPort {
  getTax(): TaxConfig;
  getById(id: string): Product | null;
  /** Delta stok pada satu VARIAN, dalam unit dasar (konversi uom sudah dikalikan). */
  adjustStock(variantId: string, delta: number): void;
}

export interface TransactionPort {
  insert(tx: PosTransaction): void;
}

export type PayDebtResult =
  | {
      ok: true;
      allocations: DebtAllocation[];
      memberTotalDebtAfter: Rupiah;
      /** Record pembayaran yang tertulis — payload `debt.create` untuk outbox. */
      record: DebtRecord;
    }
  | { ok: false; error: string };

export interface DebtPort {
  addCreditDebt(memberId: string, amount: Rupiah, dueDate: ISODate, note?: string): DebtRecord;
  payDebt(
    memberId: string,
    amount: Rupiah,
    method?: PaymentMethodKey,
    targetIds?: string[] | null,
  ): PayDebtResult;
}

export interface MemberPort {
  /** null bila tipe tak dikenal — pemanggil pakai tenor 0 (tanpa angka fiktif di FE). */
  getType(id: string): { tenorDays: number } | null;
}

export interface DocSequencePort {
  nextDocCode(prefix: string, scope: string, ymd: string): string;
}

export interface ShiftPersistencePort {
  clear(): void;
}

export interface SyncPort {
  enqueue(kind: string, idempotencyKey: string, payload: unknown): void;
  isOnline(): boolean;
  /** Dorong outbox sekarang; no-op saat offline/mock. */
  push(): void;
}

/**
 * Port non-deterministik. Tanpa ini `new Date()` dan `uuid()` terkubur di dalam
 * usecase dan hasilnya tak bisa diuji.
 */
export interface ClockPort {
  now(): Date;
}

export interface IdPort {
  uuid(): string;
}
