import { terminalResponseSchema, type TerminalClaimRequest } from "@kasirmu/contracts";
import { apiFetch } from "@/src/services/http/client";

/** Claim terminal device per outlet (POST /terminals/claim). Idempoten via deviceFingerprint. */
export function claimTerminalHttp(req: TerminalClaimRequest) {
  return apiFetch("/terminals/claim", terminalResponseSchema, { method: "POST", body: req });
}
