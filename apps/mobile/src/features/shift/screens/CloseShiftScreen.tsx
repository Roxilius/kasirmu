import { useMemo, useState } from "react";
import { Colors } from "@/src/shared/theme";
import { Alert, Pressable, ScrollView, StatusBar, TextInput, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { gradients } from "@kasirmu/theme";
import { formatCurrency, groupDigits } from "@kasirmu/format";
import type { PaymentMethodKey } from "@kasirmu/types";
import { Card, GradientButton, Text } from "@/src/shared/ui";
import { useShiftStore } from "../store";
import { usePosStore } from "@/src/features/pos/store";
import { useSyncStore } from "@/src/features/sync/store";
import { useTransactions } from "@/src/features/transactions/hooks";

export function CloseShiftScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const shift = useShiftStore((s) => s.active);
  const close = useShiftStore((s) => s.close);
  const transactions = useTransactions();
  const heldCount = usePosStore((s) => s.heldOrders.length);
  const unsyncedCount = useSyncStore((s) => s.outbox.filter((e) => e.status !== "synced").length);
  const blocked = heldCount > 0 || unsyncedCount > 0;
  const [cash, setCash] = useState("");

  const report = useMemo(() => {
    const list = transactions.filter(
      (t) => (t.shiftId === shift?.id || t.shiftId === "active") && t.status !== "cancelled",
    );
    const byMethod: Record<PaymentMethodKey, number> = { tunai: 0, qris: 0, transfer: 0 };
    let sales = 0;
    let discount = 0;
    let tax = 0;
    let voids = 0;
    for (const t of list) {
      if (t.status === "cancel_requested") voids++;
      byMethod[t.method] += t.total;
      sales += t.total;
      discount += t.discount;
      tax += t.tax;
    }
    return { count: list.length, sales, discount, tax, voids, byMethod };
  }, [transactions, shift]);

  const kasAwal = shift?.kasAwal ?? 0;
  const expected = kasAwal + report.byMethod.tunai;
  const kasAkhir = parseInt(cash.replace(/\D/g, ""), 10) || 0;
  const selisih = kasAkhir - expected;

  const onClose = () => {
    if (blocked) {
      return Alert.alert(
        "Belum bisa tutup shift",
        "Selesaikan dulu semua transaksi tersimpan (hold) dan pastikan semua transaksi tersinkron ke server.",
      );
    }
    Alert.alert(
      "Tutup Shift",
      `Kas akhir ${formatCurrency(kasAkhir)} (selisih ${formatCurrency(selisih)}). Tutup shift?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Tutup Shift",
          onPress: () => {
            close();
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
        style={{ paddingTop: insets.top + 8, paddingBottom: 20, paddingHorizontal: 16 }}
      >
        <Text className="text-2xl font-extrabold text-white">Tutup Shift</Text>
        <Text className="mt-1 text-sm text-white/80">Laporan Z & rekonsiliasi kas</Text>
      </LinearGradient>

      <ScrollView contentContainerClassName="gap-4 p-4">
        {blocked && (
          <Card className="gap-3 border border-warning bg-warning-soft">
            <View className="flex-row items-start gap-2">
              <Ionicons name="alert-circle" size={20} color={Colors.warning} />
              <View className="flex-1">
                <Text className="font-bold text-warning">Belum bisa tutup shift</Text>
                <Text variant="muted" className="mt-0.5">
                  {heldCount > 0
                    ? `${heldCount} transaksi tersimpan (hold) belum diselesaikan. `
                    : ""}
                  {unsyncedCount > 0
                    ? `${unsyncedCount} transaksi belum tersinkron ke server. `
                    : ""}
                  Selesaikan dulu sebelum menutup shift.
                </Text>
              </View>
            </View>
            <View className="flex-row gap-2">
              {heldCount > 0 && (
                <Pressable
                  className="flex-1 flex-row items-center justify-center gap-1.5 rounded-md border border-warning bg-card py-2.5"
                  onPress={() => router.push("/hold")}
                >
                  <Ionicons name="clipboard-outline" size={16} color={Colors.warning} />
                  <Text className="text-xs font-bold text-warning">Lihat Tersimpan</Text>
                </Pressable>
              )}
              {unsyncedCount > 0 && (
                <Pressable
                  className="flex-1 flex-row items-center justify-center gap-1.5 rounded-md border border-warning bg-card py-2.5"
                  onPress={() => router.push("/sync")}
                >
                  <Ionicons name="sync-outline" size={16} color={Colors.warning} />
                  <Text className="text-xs font-bold text-warning">Sinkronkan</Text>
                </Pressable>
              )}
            </View>
          </Card>
        )}

        <Card className="gap-2">
          <Text variant="label">Ringkasan</Text>
          <Row label="Transaksi" value={`${report.count}`} />
          <Row label="Total penjualan" value={formatCurrency(report.sales)} />
          <Row label="Diskon" value={formatCurrency(report.discount)} />
          <Row label="PPN" value={formatCurrency(report.tax)} />
          <Row label="Pengajuan batal" value={`${report.voids}`} />
        </Card>

        <Card className="gap-2">
          <Text variant="label">Per metode</Text>
          {(["tunai", "qris", "transfer"] as const).map((m) => (
            <Row key={m} label={m.toUpperCase()} value={formatCurrency(report.byMethod[m])} />
          ))}
        </Card>

        <Card className="gap-2">
          <Text variant="label">Rekonsiliasi Kas</Text>
          <Row label="Kas awal" value={formatCurrency(kasAwal)} />
          <Row label="Penjualan tunai" value={formatCurrency(report.byMethod.tunai)} />
          <Row label="Kas seharusnya" value={formatCurrency(expected)} bold />
          <Text variant="label">Kas akhir (hitung fisik)</Text>
          <View className="flex-row items-center rounded-md border border-primary bg-primary-100 px-3">
            <Text className="mr-1.5 text-lg font-extrabold text-primary">Rp</Text>
            <TextInput
              value={groupDigits(cash)}
              onChangeText={(t) => setCash(t.replace(/\D/g, ""))}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={Colors.textLight}
              className="h-12 flex-1 text-lg font-extrabold text-foreground"
            />
          </View>
          <Row label="Selisih" value={formatCurrency(selisih)} bold />
        </Card>
      </ScrollView>

      <View
        className="border-t border-border bg-card p-4"
        style={{ paddingBottom: 16 + insets.bottom }}
      >
        <GradientButton
          label="Tutup Shift Sekarang"
          icon="lock-closed"
          onPress={onClose}
          disabled={blocked}
        />
      </View>
    </View>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View className="flex-row justify-between">
      <Text variant="muted">{label}</Text>
      <Text className={bold ? "font-bold text-foreground" : "text-foreground"}>{value}</Text>
    </View>
  );
}
