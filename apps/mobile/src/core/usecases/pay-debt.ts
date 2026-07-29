import type { PaymentMethodKey, Rupiah } from "@kasirmu/types";
import type { DebtPort, PayDebtResult, SyncPort } from "../ports";

export interface PayDebtDeps {
  debt: DebtPort;
  sync: SyncPort;
}

export interface PayDebtInput {
  memberId: string;
  amount: Rupiah;
  method?: PaymentMethodKey;
  /** Batasi ke piutang tertentu; null = alokasi otomatis dari yang terlama. */
  targetIds?: string[] | null;
}

/**
 * Bayar piutang member: alokasikan ke piutang terbuka, lalu antre ke outbox.
 *
 * Endpoint `POST /debts` menerima record hutang maupun pembayaran — dibedakan
 * oleh `type`, jadi kind outbox-nya sama-sama `debt.create`.
 * `idempotencyKey` = id record pembayaran (unik per pembayaran).
 *
 * Gagal alokasi (nominal ≤ 0 / tak ada piutang terbuka) tidak mengantre apa pun.
 */
export function payDebt(d: PayDebtDeps, input: PayDebtInput): PayDebtResult {
  const result = d.debt.payDebt(input.memberId, input.amount, input.method, input.targetIds);
  if (!result.ok) return result;

  d.sync.enqueue("debt.create", result.record.id, result.record);
  if (d.sync.isOnline()) d.sync.push();
  return result;
}
