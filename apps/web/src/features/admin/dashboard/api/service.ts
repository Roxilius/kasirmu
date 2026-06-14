import "server-only";
import type {
  DashboardSummary,
  MrrPoint,
  PaketDistribution,
  RecentActivity,
  SignupPoint,
  UserActivityItem,
} from "@kasirmu/types";
import {
  DASHBOARD_SUMMARY,
  MRR_DATA,
  NEW_SIGNUPS,
  PAKET_DIST,
  RECENT_ACTIVITY,
  USER_ACTIVITY,
} from "@/features/admin/dashboard/api/_mock/dashboard";

// ============================================================
// Dashboard analytics API interface — mock-backed.
// ============================================================

export async function getDashboardSummary(): Promise<DashboardSummary> {
  return DASHBOARD_SUMMARY;
}

export async function getMrrSeries(): Promise<MrrPoint[]> {
  return MRR_DATA;
}

export async function getNewSignupsSeries(): Promise<SignupPoint[]> {
  return NEW_SIGNUPS;
}

export async function getPaketDistribution(): Promise<PaketDistribution[]> {
  return PAKET_DIST;
}

export async function getRecentActivity(): Promise<RecentActivity[]> {
  return RECENT_ACTIVITY;
}

export async function getUserActivityTimeline(ownerId: string): Promise<UserActivityItem[]> {
  // Mock returns the same timeline for every owner. `ownerId` will be honoured
  // once the real API is wired up.
  void ownerId;
  return USER_ACTIVITY;
}
