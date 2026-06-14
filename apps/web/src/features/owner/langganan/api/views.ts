import "server-only";
import type { SubscriptionData } from "../types";
import { serverApiGet } from "@/server/server-client";

export type LanggananScreenView = SubscriptionData;

const EMPTY: SubscriptionData = {
  activePackage: "starter",
  status: "past_due",
  renewDate: null,
  plans: [],
  pendingDowngrade: null,
  invoices: [],
  allowedMethods: [],
  billingPreference: { renewalMode: "auto", savedInstrument: null },
};

export async function getLanggananScreen(): Promise<LanggananScreenView> {
  const data = await serverApiGet<SubscriptionData>("/api/subscription");
  return data ?? EMPTY;
}
