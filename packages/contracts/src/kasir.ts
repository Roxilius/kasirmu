import { z } from "zod";
import { memberStatusSchema } from "./domain";
import { paymentMethodSchema } from "./transaction";

/** Request/response endpoint mutasi & sync kasir (selaras API_CONTRACT §Kasir). */

// ── Member ──────────────────────────────────────────────────────────
export const createMemberRequestSchema = z.object({
  clientMemberId: z.string().optional(),
  name: z.string(),
  phone: z.string(),
  email: z.string().optional(),
  address: z.string().optional(),
  memberTypeId: z.string(),
  status: memberStatusSchema.optional(),
});
export const updateMemberRequestSchema = createMemberRequestSchema;

// ── Hutang ──────────────────────────────────────────────────────────
export const createDebtRequestSchema = z.object({
  memberId: z.string(),
  type: z.enum(["debt", "payment"]),
  amount: z.number().int().positive(),
  dueDate: z.string().optional(),
  note: z.string().optional(),
  method: paymentMethodSchema.optional(),
  /** Target piutang yang dibayar (untuk type 'payment'). */
  targetIds: z.array(z.string()).nullable().optional(),
});

// ── Terminal (registrasi device per outlet) ─────────────────────────
export const terminalClaimRequestSchema = z.object({
  outletId: z.string(),
  /** Id instalasi device (stabil per-app-install) — kunci idempotensi claim. */
  deviceFingerprint: z.string(),
  label: z.string().optional(),
});
export const terminalResponseSchema = z.object({
  id: z.string(),
  outletId: z.string(),
  /** Kode terminal urut per outlet ("01","02"); segmen pembeda kode dokumen device. */
  code: z.string(),
  deviceFingerprint: z.string(),
  label: z.string().optional(),
});

// ── Shift ───────────────────────────────────────────────────────────
export const openShiftRequestSchema = z.object({
  outletId: z.string(),
  kasAwal: z.number().int().nonnegative(),
  // Kode shift device-authoritative (mis. "SH-01-160626-001"); BE simpan apa adanya (tak renumber).
  code: z.string(),
});
export const closeShiftRequestSchema = z.object({
  kasAkhir: z.number().int().nonnegative(),
  keterangan: z.string().optional(),
});
export const shiftResponseSchema = z.object({
  id: z.string(),
  code: z.string(),
  kasirId: z.string(),
  kasirName: z.string(),
  outletId: z.string(),
  outletName: z.string(),
  openedAt: z.string(),
  kasAwal: z.number(),
  closedAt: z.string().optional(),
  kasAkhir: z.number().optional(),
  selisih: z.number().optional(),
  txnCount: z.number(),
  totalOmzet: z.number(),
  status: z.string(),
});

// ── Transaksi ───────────────────────────────────────────────────────
export const cancelTransactionRequestSchema = z.object({ reason: z.string() });

// ── Pull delta granular (per-resource) ──────────────────────────────
// BE granular: tiap resource ditarik via GET /<resource>?since=<cursor>.
// `items` = entity berubah sejak cursor; `cursor` = posisi baru.
export const deltaResponseSchema = <T extends z.ZodTypeAny>(item: T) =>
  z.object({ items: z.array(item), cursor: z.string() });

export type CreateMemberRequest = z.infer<typeof createMemberRequestSchema>;
export type UpdateMemberRequest = z.infer<typeof updateMemberRequestSchema>;
export type CreateDebtRequest = z.infer<typeof createDebtRequestSchema>;
export type OpenShiftRequest = z.infer<typeof openShiftRequestSchema>;
export type CloseShiftRequest = z.infer<typeof closeShiftRequestSchema>;
export type ShiftResponse = z.infer<typeof shiftResponseSchema>;
export type TerminalClaimRequest = z.infer<typeof terminalClaimRequestSchema>;
export type TerminalResponse = z.infer<typeof terminalResponseSchema>;
