"use server";

import type { OwnerLiveActivity } from "./types";
import { serverApiGet } from "@/server/server-client";

/** Polling live-activity dashboard via server action (bukan apiClient). */
export async function fetchLiveActivityAction(): Promise<OwnerLiveActivity | null> {
  return serverApiGet<OwnerLiveActivity>("/api/dashboard/live-activity");
}
