import type { TerminalClaimRequest, TerminalResponse } from "@kasirmu/contracts";
import { MOCK_TERMINALS } from "@kasirmu/mock";

/**
 * Claim terminal mock: petakan outletId → terminal seed (@kasirmu/mock); code default "01"
 * per outlet (single-device). Saat BE aktif (API_BASE_URL terisi), terminal.http yang dipakai.
 */
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function claimTerminalMock(req: TerminalClaimRequest): Promise<TerminalResponse> {
  await delay(150);
  const t = MOCK_TERMINALS.find((x) => x.outletId === req.outletId) ?? MOCK_TERMINALS[0];
  return {
    id: t.id,
    outletId: req.outletId,
    code: t.code,
    deviceFingerprint: req.deviceFingerprint,
    label: t.label,
  };
}
