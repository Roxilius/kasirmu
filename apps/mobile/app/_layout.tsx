import "react-native-gesture-handler";
import "../global.css";
import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import * as SplashScreen from "expo-splash-screen";
import { AppProviders } from "@/src/providers/AppProviders";
import { useDatabaseMigrations } from "@/src/bootstrap/database";
import { reconcileMockData } from "@/src/bootstrap/reconcile";
import { seedDatabase } from "@/src/bootstrap/seed";
import { useRestoreSession } from "@/src/stores/restore";

export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();

// app/ hanya app-shell (font, splash, providers, navigator) — tanpa business logic.
export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
  });
  // Init DB lokal (migrasi Drizzle) sebelum apa pun membaca SQLite (SDD §7.4).
  const { success: migrated, error: migrationError } = useDatabaseMigrations();
  // Semai mock setelah migrasi (idempoten; dilewati bila backend aktif/DB terisi).
  const [seeded, setSeeded] = useState(false);
  // Restore sesi cold start (AuthGate, SDD §6.3) — hanya setelah migrasi+seed siap
  // agar baca SQLite valid; tahan splash agar gate tak melempar ke /login dini.
  const restored = useRestoreSession(migrated && seeded);
  const ready = loaded && migrated && seeded && restored;

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (migrationError) throw migrationError;
  }, [migrationError]);

  useEffect(() => {
    if (migrated && !seeded) {
      // Wipe satu-kali data seed mock bila pindah ke mode BE (no-op di mode mock),
      // lalu seed (no-op di mode BE). Keduanya SEBELUM restore sesi baca SQLite.
      reconcileMockData();
      seedDatabase();
      setSeeded(true);
    }
  }, [migrated, seeded]);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false }} />
    </AppProviders>
  );
}
