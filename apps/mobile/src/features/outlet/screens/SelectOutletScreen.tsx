import { useState } from "react";
import { Colors } from "@/src/shared/theme";
import { Alert, FlatList, Pressable, StatusBar, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { gradients } from "@kasirmu/theme";
import type { Outlet } from "@kasirmu/types";
import { EmptyState, GradientButton, Text } from "@/src/shared/ui";
import { useAuthStore } from "@/src/stores/auth";
import { useLogout } from "@/src/stores/session";
import { useOutletStore } from "@/src/stores/outlet";

export function SelectOutletScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const select = useOutletStore((s) => s.select);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const outlets = user?.outlets ?? [];

  const onContinue = () => {
    const outlet = outlets.find((o) => o.id === selectedId);
    if (!outlet) return Alert.alert("Perhatian", "Pilih outlet terlebih dahulu");
    select(outlet);
    router.replace("/");
  };

  const renderItem = ({ item }: { item: Outlet }) => {
    const on = selectedId === item.id;
    return (
      <Pressable
        onPress={() => setSelectedId(item.id)}
        className={`mb-3 flex-row items-center gap-3 rounded-lg border-2 bg-card p-4 ${
          on ? "border-primary bg-primary-100" : "border-transparent"
        }`}
      >
        <View
          className={`h-13 w-13 items-center justify-center rounded-md ${on ? "bg-primary" : "bg-primary-100"}`}
          style={{ width: 52, height: 52 }}
        >
          <Ionicons name="storefront" size={26} color={on ? Colors.white : Colors.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-foreground">{item.name}</Text>
          <View className="mt-0.5 flex-row items-center gap-1">
            <Ionicons name="location-outline" size={12} color={Colors.textSecondary} />
            <Text variant="muted" numberOfLines={1} className="flex-1">
              {item.address}
            </Text>
          </View>
          <View className="mt-1.5 flex-row items-center gap-1.5 self-start rounded-full bg-success/10 px-2 py-0.5">
            <View className="h-1.5 w-1.5 rounded-full bg-success" />
            <Text className="text-[10px] font-bold text-success">Aktif</Text>
          </View>
        </View>
        <View
          className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
            on ? "border-primary bg-primary" : "border-border"
          }`}
        >
          {on ? <Ionicons name="checkmark" size={16} color={Colors.white} /> : null}
        </View>
      </Pressable>
    );
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={gradients.mint}
        style={{ paddingTop: insets.top + 8, paddingBottom: 24, paddingHorizontal: 16 }}
      >
        <View className="mb-5 flex-row items-center justify-between">
          <View className="max-w-[220px] flex-row items-center gap-2 rounded-full bg-white/20 px-2 py-1">
            <View className="h-7 w-7 items-center justify-center rounded-full bg-white">
              <Text className="text-xs font-extrabold text-primary">{user?.name?.[0]}</Text>
            </View>
            <Text numberOfLines={1} className="max-w-[150px] text-xs font-semibold text-white">
              {user?.name}
            </Text>
          </View>
          <Pressable
            onPress={() => void logout()}
            className="h-9 w-9 items-center justify-center rounded-full bg-white/20"
          >
            <Ionicons name="log-out-outline" size={18} color={Colors.white} />
          </Pressable>
        </View>
        <Text className="text-2xl font-extrabold text-white">Pilih Outlet</Text>
        <Text className="mt-1 text-sm text-white/80">
          Tentukan outlet tempat Anda bertugas hari ini
        </Text>
      </LinearGradient>

      <FlatList
        data={outlets}
        keyExtractor={(o) => o.id}
        renderItem={renderItem}
        contentContainerClassName="p-4"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="storefront-outline"
            title="Belum ada outlet"
            message="Anda belum ditugaskan ke outlet mana pun. Hubungi pemilik (owner) untuk menambahkan akses outlet ke akun Anda."
            action={
              <GradientButton
                label="Kembali ke Login"
                icon="arrow-back"
                onPress={() => void logout()}
              />
            }
          />
        }
      />

      <View
        className="border-t border-border bg-card p-4"
        style={{ paddingBottom: 16 + insets.bottom }}
      >
        <GradientButton
          label="Lanjut"
          icon="arrow-forward"
          disabled={!selectedId}
          onPress={onContinue}
        />
      </View>
    </View>
  );
}
