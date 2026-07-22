import { Redirect, Stack } from "expo-router";
import { useAuthStore } from "@/src/features/auth";
import { useSyncEngine, useNetworkStatus, useTerminalClaim } from "@/src/sync/hooks";

export default function AppLayout() {
  const status = useAuthStore((s) => s.status);
  useNetworkStatus(); // NetInfo → status online store
  useSyncEngine(); // pemicu sync (push outbox + pull delta) saat online
  useTerminalClaim(); // claim terminal device saat outlet aktif (segmen kode dokumen)
  if (status !== "authenticated") return <Redirect href="/login" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
