import "server-only";
import type {
  BillingHistoryItem,
  ChangeLogItem,
  Subscription,
  SubscriptionStats,
} from "@kasirmu/types";
import {
  MOCK_BILLING_HISTORY_BY_SUB,
  MOCK_CHANGE_LOG_BY_SUB,
  MOCK_SUBSCRIPTIONS,
} from "./_mock/subscriptions";

const subscriptions: Subscription[] = [...MOCK_SUBSCRIPTIONS];
const billingHistoryMap: Record<string, BillingHistoryItem[]> = { ...MOCK_BILLING_HISTORY_BY_SUB };
const changeLogMap: Record<string, ChangeLogItem[]> = { ...MOCK_CHANGE_LOG_BY_SUB };

export async function getSubscriptions(): Promise<Subscription[]> {
  return subscriptions;
}

export async function getSubscriptionById(id: string): Promise<Subscription | null> {
  return subscriptions.find((s) => s.id === id) ?? null;
}

export async function getSubscriptionByOwnerId(ownerId: string): Promise<Subscription | null> {
  return subscriptions.find((s) => s.ownerId === ownerId) ?? null;
}

export async function getBillingHistoryBySubId(subId: string): Promise<BillingHistoryItem[]> {
  return billingHistoryMap[subId] ?? [];
}

export async function getBillingHistoryByOwnerId(ownerId: string): Promise<BillingHistoryItem[]> {
  const sub = subscriptions.find((s) => s.ownerId === ownerId);
  return sub ? (billingHistoryMap[sub.id] ?? []) : [];
}

export async function getChangeLogBySubId(subId: string): Promise<ChangeLogItem[]> {
  return changeLogMap[subId] ?? [];
}

export async function getSubscriptionStats(): Promise<SubscriptionStats> {
  return {
    active: 292,
    trial: 84,
    pastDue: 3,
    cancelled: 8,
    mrrTotal: 46_200_000,
  };
}
