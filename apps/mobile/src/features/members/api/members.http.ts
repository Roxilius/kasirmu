import { z } from "zod";
import { memberSchema, deltaResponseSchema } from "@kasirmu/contracts";
import { apiFetch } from "@/src/services/http/client";

const memberDelta = deltaResponseSchema(memberSchema);
const deletedSchema = z.object({ id: z.string() });

/** Member granular: pull delta + CRUD. */
export const membersApi = {
  pull: (since: string | null) =>
    apiFetch(`/members${since ? `?since=${encodeURIComponent(since)}` : ""}`, memberDelta),
  create: (body: unknown, idempotencyKey: string) =>
    apiFetch("/members", memberSchema, { method: "POST", body, idempotencyKey }),
  update: (id: string, body: unknown, idempotencyKey: string) =>
    apiFetch(`/members/${id}`, memberSchema, { method: "PUT", body, idempotencyKey }),
  remove: (id: string, idempotencyKey: string) =>
    apiFetch(`/members/${id}`, deletedSchema, { method: "DELETE", idempotencyKey }),
};
