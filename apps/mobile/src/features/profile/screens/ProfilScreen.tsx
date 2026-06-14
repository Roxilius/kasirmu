import { Pressable, ScrollView, StatusBar, View } from "react-native";
import { Colors } from "@/src/shared/theme";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { gradients } from "@kasirmu/theme";
import { formatCurrency } from "@kasirmu/format";
import { Button, Card, Text } from "@/src/shared/ui";
import { useAuthStore, useLogout } from "@/src/features/auth";
import { useOutletStore } from "@/src/features/outlet";
import { useShiftStore } from "@/src/features/shift/store";

const PERMISSION_LABELS: Record<string, string> = {
  canCancel: "Batalkan transaksi",
  canDiscount: "Beri diskon",
  canViewShiftReport: "Lihat laporan shift",
  canViewCostPrice: "Lihat harga modal",
  canManageMembers: "Kelola member",
};

export function ProfilScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const outlet = useOutletStore((s) => s.activeOutlet);
  const shift = useShiftStore((s) => s.active);
  const logout = useLogout();

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={gradients.mint}
        style={{ paddingTop: insets.top + 8, paddingBottom: 24, paddingHorizontal: 16 }}
      >
        <View className="flex-row items-center gap-3">
          <View className="h-14 w-14 items-center justify-center rounded-full bg-white">
            <Text className="text-xl font-extrabold text-primary">{user?.name?.[0]}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-xl font-extrabold text-white">{user?.name}</Text>
            <Text className="text-xs text-white/80">{user?.email}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerClassName="gap-4 p-4">
        <Card className="gap-2">
          <Text variant="label">Shift &amp; Outlet</Text>
          <View className="flex-row justify-between">
            <Text variant="muted">Outlet</Text>
            <Text>{outlet?.name ?? "—"}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text variant="muted">Kas awal</Text>
            <Text>{shift ? formatCurrency(shift.kasAwal) : "—"}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text variant="muted">Status</Text>
            <Text className="font-semibold text-primary">{shift ? "Aktif" : "Tidak ada"}</Text>
          </View>
        </Card>

        <Card className="gap-2">
          <Text variant="label">Izin kasir</Text>
          {user
            ? Object.entries(user.permissions).map(([k, v]) => (
                <View key={k} className="flex-row items-center justify-between">
                  <Text variant="muted">{PERMISSION_LABELS[k] ?? k}</Text>
                  <Ionicons
                    name={v ? "checkmark-circle" : "close-circle"}
                    size={18}
                    color={v ? Colors.success : Colors.error}
                  />
                </View>
              ))
            : null}
        </Card>

        <Card className="gap-0 p-0">
          {[
            { label: "Member", icon: "people-outline", href: "/members" as const },
            { label: "Piutang", icon: "wallet-outline", href: "/debtor" as const },
            { label: "Sinkronisasi", icon: "sync-outline", href: "/sync" as const },
          ].map((m, i) => (
            <Pressable
              key={m.href}
              onPress={() => router.push(m.href)}
              className={`flex-row items-center justify-between p-4 ${i > 0 ? "border-t border-border" : ""}`}
            >
              <View className="flex-row items-center gap-3">
                <Ionicons name={m.icon as never} size={20} color={Colors.primary} />
                <Text>{m.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textLight} />
            </Pressable>
          ))}
        </Card>

        <Button
          label="Tutup Shift"
          variant="secondary"
          onPress={() => router.push("/close-shift")}
        />
        <Button label="Keluar" variant="outline" onPress={() => void logout()} />
      </ScrollView>
    </View>
  );
}
