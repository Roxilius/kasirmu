import { payDebtDeps } from "@/src/core/container";
import { payDebt as payDebtUseCase, type PayDebtInput } from "@/src/core/usecases/pay-debt";
import type { PayDebtResult } from "@/src/core/ports";

/**
 * Mutasi piutang (sisi TULIS). Menyentuh uang → lewat usecase, bukan DAO
 * langsung (aturan batas conventions §6).
 */
export function payDebt(input: PayDebtInput): PayDebtResult {
  return payDebtUseCase(payDebtDeps, input);
}
