import { Redirect, Stack } from "expo-router";
import { useAuthStore } from "@/src/features/auth";
import { useSyncEngine, useNetworkStatus } from "@/src/sync/hooks";

export default function AppLayout() {
  const status = useAuthStore((s) => s.status);
  useNetworkStatus(); // NetInfo → status online store
  useSyncEngine(); // pemicu sync (push outbox + pull delta) saat online
  if (status !== "authenticated") return <Redirect href="/login" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
