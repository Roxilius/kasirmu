import { useState } from "react";
import { Colors } from "@/src/shared/theme";
import { Alert, Pressable, ScrollView, StatusBar, TextInput, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { gradients } from "@kasirmu/theme";
import { formatCurrency, groupDigits } from "@kasirmu/format";
import { GradientButton, Text } from "@/src/shared/ui";
import { useAuthStore } from "@/src/stores/auth";
import { useLogout } from "@/src/stores/session";
import { useOutletStore } from "@/src/stores/outlet";
import { useShiftStore } from "@/src/stores/shift";

const QUICK_AMOUNTS = [100000, 200000, 300000, 500000];

export function OpenShiftScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const activeOutlet = useOutletStore((s) => s.activeOutlet);
  const resetOutlet = useOutletStore((s) => s.reset);
  const open = useShiftStore((s) => s.open);
  const [cash, setCash] = useState("");

  // "Ganti" hanya relevan bila kasir punya >1 outlet untuk dipilih.
  const canChangeOutlet = (user?.outlets.length ?? 0) > 1;

  // Ke layar Pilih Outlet: reset outlet aktif lalu lewati gate index (`/open-shift`
  // di grup (app) tak menjaga outlet, jadi reset saja tak cukup memicu redirect).
  const changeOutlet = () => {
    resetOutlet();
    router.replace("/");
  };

  // Back mundur satu langkah: multi-outlet → Pilih Outlet; selain itu → Login.
  const onBack = () => (canChangeOutlet ? changeOutlet() : void logout());

  const amount = parseInt(cash.replace(/\D/g, ""), 10) || 0;

  const onOpen = () => {
    if (!cash.trim()) return Alert.alert("Perhatian", "Masukkan jumlah kas awal terlebih dahulu");
    if (!activeOutlet) return;
    Alert.alert(
      "Buka Shift",
      `Anda akan membuka shift dengan kas awal ${formatCurrency(amount)}. Lanjutkan?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Buka Shift",
          onPress: () => {
            open(activeOutlet.id, amount);
            router.replace("/");
          },
        },
      ],
    );
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={gradients.mint}
        style={{ paddingTop: insets.top + 8, paddingBottom: 24, paddingHorizontal: 16 }}
      >
        <Pressable
          onPress={onBack}
          className="mb-3 h-9 w-9 items-center justify-center rounded-full bg-white/20 active:opacity-80"
        >
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </Pressable>
        <View
          className="mb-3 h-15 w-15 items-center justify-center rounded-full bg-white/20"
          style={{ width: 60, height: 60 }}
        >
          <Ionicons name="time-outline" size={32} color={Colors.white} />
        </View>
        <Text className="text-2xl font-extrabold text-white">Buka Shift</Text>
        <Text className="mt-1 text-sm text-white/80">
          Catat kas awal sebelum melayani transaksi
        </Text>
      </LinearGradient>

      <ScrollView contentContainerClassName="p-4 gap-4">
        <View className="flex-row items-center gap-3 rounded-lg bg-card p-3">
          <View className="h-11 w-11 items-center justify-center rounded-md bg-primary-100">
            <Ionicons name="storefront" size={22} color={Colors.primary} />
          </View>
          <View className="flex-1">
            <Text variant="muted">Outlet</Text>
            <Text className="text-sm font-bold text-foreground">{activeOutlet?.name}</Text>
          </View>
          {canChangeOutlet ? (
            <Pressable onPress={changeOutlet} className="rounded-full bg-primary-100 px-3 py-1.5">
              <Text className="text-xs font-bold text-primary">Ganti</Text>
            </Pressable>
          ) : null}
        </View>

        <View className="gap-1 rounded-lg bg-card p-3">
          {[
            { icon: "person-circle-outline", label: "Kasir", val: user?.name },
            {
              icon: "calendar-outline",
              label: "Tanggal",
              val: new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              }),
            },
            {
              icon: "time",
              label: "Jam",
              val: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
            },
          ].map((r) => (
            <View key={r.label} className="flex-row items-center gap-2.5 py-1.5">
              <Ionicons name={r.icon as never} size={20} color={Colors.textSecondary} />
              <Text variant="muted" className="w-20">
                {r.label}
              </Text>
              <Text className="flex-1 text-sm font-semibold text-foreground">{r.val}</Text>
            </View>
          ))}
        </View>

        <View className="gap-2">
          <Text variant="label">Kas Awal (Modal Laci)</Text>
          <View className="flex-row items-center rounded-md border-[1.5px] border-primary bg-primary-100 px-3">
            <Text className="mr-1.5 text-lg font-extrabold text-primary">Rp</Text>
            <TextInput
              value={groupDigits(cash)}
              onChangeText={(t) => setCash(t.replace(/\D/g, ""))}
              placeholder="0"
              keyboardType="numeric"
              placeholderTextColor={Colors.textLight}
              className="h-14 flex-1 text-xl font-extrabold text-foreground"
            />
          </View>
          <Text variant="muted">Pilih cepat:</Text>
          <View className="flex-row flex-wrap gap-2">
            {QUICK_AMOUNTS.map((amt) => (
              <Pressable
                key={amt}
                onPress={() => setCash(String(amt))}
                className="rounded-full border-[1.5px] border-border bg-card px-3.5 py-2.5"
              >
                <Text className="text-xs font-bold text-primary">{formatCurrency(amt)}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View className="flex-row items-start gap-2 rounded-md bg-primary-100 p-3">
          <Ionicons name="information-circle" size={18} color={Colors.info} />
          <Text className="flex-1 text-xs leading-5 text-neutral-500">
            Pastikan jumlah kas awal sesuai dengan uang fisik di laci. Selisih akan terdeteksi saat
            tutup shift.
          </Text>
        </View>
      </ScrollView>

      <View
        className="border-t border-border bg-card p-4"
        style={{ paddingBottom: 16 + insets.bottom }}
      >
        <GradientButton label="Buka Shift Sekarang" icon="play" onPress={onOpen} />
      </View>
    </View>
  );
}
