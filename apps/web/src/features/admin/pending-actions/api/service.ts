import "server-only";
import type { PendingAction, PendingActionStats } from "@kasirmu/types";
import { MOCK_PENDING_ACTIONS } from "./_mock/pending-actions";

const pendingActions: PendingAction[] = [...MOCK_PENDING_ACTIONS];

export async function getPendingActions(): Promise<PendingAction[]> {
  return pendingActions;
}

export async function getPendingActionsBySubId(subId: string): Promise<PendingAction[]> {
  return pendingActions.filter((p) => p.subId === subId);
}

export async function getPendingActionStats(): Promise<PendingActionStats> {
  return {
    total: pendingActions.length,
    highPriority: pendingActions.filter((p) => p.priority === "high").length,
    avgAgeDays: 4.8,
    outstandingAmount: 3_200_000,
  };
}
