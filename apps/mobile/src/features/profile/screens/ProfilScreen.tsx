import { useMemo, type ComponentProps, type ReactNode } from "react";
import { Pressable, ScrollView, StatusBar, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { gradients } from "@kasirmu/theme";
import { formatCurrency, formatDateTime } from "@kasirmu/format";
import { cn } from "@/src/shared/lib/cn";
import { Colors, Shadow } from "@/src/shared/theme";
import { Button, Card, Text } from "@/src/shared/ui";
import { useAuthStore } from "@/src/stores/auth";
import { useLogout } from "@/src/stores/session";
import { useOutletStore } from "@/src/stores/outlet";
import { useShiftStore } from "@/src/stores/shift";
import { usePosStore } from "@/src/stores/pos";
import { useSyncStore } from "@/src/stores/sync";
import { useTransactions } from "@/src/queries/transactions";

type IoniconName = ComponentProps<typeof Ionicons>["name"];
type AppHref = Parameters<ReturnType<typeof useRouter>["push"]>[0];

interface SettingItem {
  icon: IoniconName;
  label: string;
  href: AppHref;
  status?: string;
}

export function ProfilScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const outlet = useOutletStore((s) => s.activeOutlet);
  const shift = useShiftStore((s) => s.active);
  const heldCount = usePosStore((s) => s.heldOrders.length);
  const online = useSyncStore((s) => s.online);
  const pending = useSyncStore((s) => s.outbox.filter((e) => e.status === "pending").length);
  const logout = useLogout();
  const transactions = useTransactions();

  // Status sinkronisasi nyata dari store; printer statis (belum ada fitur).
  const syncStatus = !online ? "Offline" : pending > 0 ? `${pending} menunggu` : "Tersinkron";

  const deviceItems: SettingItem[] = [
    {
      icon: "print-outline",
      label: "Printer Thermal",
      href: "/printer",
      status: "Belum terhubung",
    },
    { icon: "sync-outline", label: "Status Sinkronisasi", href: "/sync", status: syncStatus },
  ];
  const helpItems: SettingItem[] = [
    { icon: "help-buoy-outline", label: "Pusat Bantuan", href: "/help" },
    { icon: "call-outline", label: "Kontak Owner", href: "/contact-owner" },
    { icon: "information-circle-outline", label: "Tentang Aplikasi", href: "/about" },
  ];

  // Statistik shift berjalan dari transaksi shift aktif (reactive).
  const stats = useMemo(() => {
    const mine = shift ? transactions.filter((t) => t.shiftId === shift.id) : [];
    const done = mine.filter((t) => t.status === "completed");
    return {
      count: mine.length,
      done: done.length,
      omzet: done.reduce((sum, t) => sum + t.total, 0),
    };
  }, [transactions, shift]);

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={gradients.mint}
        style={{ paddingTop: insets.top + 8, paddingBottom: 28, paddingHorizontal: 16 }}
      >
        <Text className="text-center text-lg font-bold text-white" maxFontSizeMultiplier={1.3}>
          Profil Kasir
        </Text>
        <View className="mt-5 items-center gap-2">
          <View
            className="h-24 w-24 items-center justify-center rounded-full bg-white"
            style={Shadow.md}
          >
            <Text className="text-4xl font-extrabold text-primary">{user?.name?.[0] ?? "?"}</Text>
          </View>
          <Text
            className="text-2xl font-extrabold text-white"
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {user?.name ?? "—"}
          </Text>
          {user?.role ? (
            <View className="rounded-full bg-white/25 px-3 py-1">
              <Text className="text-xs font-semibold text-white">{user.role.toLowerCase()}</Text>
            </View>
          ) : null}
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerClassName="gap-4 p-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Kartu shift aktif */}
        <Card className="gap-3">
          <View className="flex-row items-center gap-2">
            <View className="h-2.5 w-2.5 rounded-full bg-success" />
            <Text className="font-bold text-foreground">Shift Sedang Aktif</Text>
          </View>
          {shift ? (
            <View className="gap-2">
              <DetailRow label="Kode Shift" value={shift.code} />
              <DetailRow label="Outlet" value={outlet?.name ?? "—"} />
              <DetailRow label="Mulai" value={formatDateTime(shift.openedAt)} />
              <DetailRow label="Kas Awal" value={formatCurrency(shift.kasAwal)} />
              <DetailRow label="Transaksi" value={String(stats.count)} />
              <DetailRow label="Omzet Berjalan" value={formatCurrency(stats.omzet)} accent />
            </View>
          ) : (
            <Text variant="muted">Belum ada shift aktif.</Text>
          )}
        </Card>

        {/* Tile statistik */}
        <View className="flex-row gap-3">
          <StatTile icon="pause" tint={Colors.warning} value={heldCount} label="Hold" />
          <StatTile
            icon="checkmark-circle"
            tint={Colors.success}
            value={stats.done}
            label="Trx Selesai"
          />
        </View>

        {/* Perangkat */}
        <SettingsSection title="Perangkat">
          {deviceItems.map((item, i) => (
            <SettingsRow
              key={item.label}
              item={item}
              first={i === 0}
              onPress={() => router.push(item.href)}
            />
          ))}
        </SettingsSection>

        {/* Bantuan */}
        <SettingsSection title="Bantuan">
          {helpItems.map((item, i) => (
            <SettingsRow
              key={item.label}
              item={item}
              first={i === 0}
              onPress={() => router.push(item.href)}
            />
          ))}
        </SettingsSection>

        {/* Footer: hanya tombol keluar */}
        <Button label="Keluar" variant="outline" onPress={() => void logout()} />
      </ScrollView>
    </View>
  );
}

/** Baris label–nilai pada kartu shift; `accent` untuk nilai penting (omzet). */
function DetailRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text variant="muted" maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
      <Text
        className={cn(
          "flex-1 text-right font-medium",
          accent ? "font-bold text-primary" : "text-foreground",
        )}
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
      >
        {value}
      </Text>
    </View>
  );
}

/** Grup pengaturan: judul section + kartu berisi baris. */
function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="px-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {title}
      </Text>
      <Card className="gap-0 p-0">{children}</Card>
    </View>
  );
}

/** Baris pengaturan ala list: ikon mint + label + status (opsional) + chevron. */
function SettingsRow({
  item,
  first,
  onPress,
}: {
  item: SettingItem;
  first: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={cn(
        "flex-row items-center gap-3 p-4 active:opacity-70",
        !first && "border-t border-border",
      )}
    >
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
        <Ionicons name={item.icon} size={20} color={Colors.primary} />
      </View>
      <Text
        className="flex-1 font-semibold text-foreground"
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
      >
        {item.label}
      </Text>
      {item.status ? (
        <Text variant="muted" className="text-xs" numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {item.status}
        </Text>
      ) : null}
      <Ionicons name="chevron-forward" size={18} color={Colors.textLight} />
    </Pressable>
  );
}

/** Tile statistik ringkas (ikon + angka + label), lebar membagi rata via flex-1. */
function StatTile({
  icon,
  tint,
  value,
  label,
}: {
  icon: IoniconName;
  tint: string;
  value: number;
  label: string;
}) {
  return (
    <Card className="flex-1 items-center gap-1 py-4">
      <Ionicons name={icon} size={24} color={tint} />
      <Text className="text-2xl font-extrabold text-foreground" maxFontSizeMultiplier={1.3}>
        {value}
      </Text>
      <Text variant="muted" className="text-xs" maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </Card>
  );
}
