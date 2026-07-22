import { useMemo, useState } from "react";
import { Alert, FlatList, Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatCurrency, formatDateTime } from "@kasirmu/format";
import type { TransactionStatus } from "@kasirmu/types";
import type { PosTransaction } from "@/src/shared/types/transaction";
import {
  AppBottomSheet,
  Button,
  EmptyState,
  GradientButton,
  ScreenHeader,
  Text,
} from "@/src/shared/ui";
import { Colors, Shadow } from "@/src/shared/theme";
import { useAuthStore } from "@/src/features/auth";
import { useShiftStore } from "@/src/features/shift/store";
import { useTransactions, transactionsDao } from "../hooks";

const STATUS_META: Record<TransactionStatus, { label: string; cls: string }> = {
  completed: { label: "Selesai", cls: "bg-success/10 text-success" },
  cancel_requested: { label: "Menunggu dibatalkan", cls: "bg-warning/10 text-warning" },
  cancelled: { label: "Dibatalkan", cls: "bg-danger/10 text-danger" },
};

const FILTERS: { key: "all" | TransactionStatus; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "completed", label: "Selesai" },
  { key: "cancel_requested", label: "Menunggu dibatalkan" },
  { key: "cancelled", label: "Dibatalkan" },
];

export function RiwayatScreen() {
  const insets = useSafeAreaInsets();
  const transactions = useTransactions();
  const requestCancel = transactionsDao.requestCancel;
  const cancelDirect = transactionsDao.cancelDirect;
  const canCancel = useAuthStore((s) => s.user?.permissions.canCancel ?? false);
  const shiftCode = useShiftStore((s) => s.active?.code);
  const [filter, setFilter] = useState<"all" | TransactionStatus>("all");
  const [detail, setDetail] = useState<PosTransaction | null>(null);

  const data = useMemo(
    () => (filter === "all" ? transactions : transactions.filter((t) => t.status === filter)),
    [transactions, filter],
  );

  // Ringkasan shift di subtitle header: "Shift xxxxxx · N selesai · Rp total".
  const summary = useMemo(() => {
    const done = transactions.filter((t) => t.status === "completed");
    return { count: done.length, total: done.reduce((s, t) => s + t.total, 0) };
  }, [transactions]);

  const onCancel = (tx: PosTransaction) => {
    Alert.alert("Batalkan transaksi", `${tx.code} — ${formatCurrency(tx.total)}?`, [
      { text: "Tidak", style: "cancel" },
      {
        text: canCancel ? "Batalkan" : "Ajukan",
        style: "destructive",
        onPress: () => {
          if (canCancel) cancelDirect(tx.id, "Dibatalkan kasir");
          else requestCancel(tx.id, "Diajukan kasir");
          setDetail(null);
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Riwayat Transaksi"
        subtitle={`Shift ${shiftCode ?? "-"} · ${summary.count} selesai · ${formatCurrency(summary.total)}`}
      />

      <View className="bg-background">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 px-4 py-3"
        >
          {FILTERS.map((f) => {
            const on = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                className={`rounded-full border-[1.5px] px-4 py-2 ${on ? "border-primary bg-primary" : "border-border bg-card"}`}
              >
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                  className={`text-xs font-semibold ${on ? "text-white" : "text-neutral-500"}`}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={data}
        keyExtractor={(t) => t.id}
        className="flex-1"
        contentContainerClassName="gap-2.5 px-4 pt-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="receipt-outline"
            title="Belum ada transaksi"
            message="Transaksi yang dibuat akan tampil di sini."
          />
        }
        renderItem={({ item }) => {
          const meta = STATUS_META[item.status];
          const cashier = item.kasirName || item.cashier || "-";
          return (
            <Pressable
              onPress={() => setDetail(item)}
              style={Shadow.sm}
              className="flex-row items-center gap-3 rounded-2xl bg-card p-3 active:opacity-90"
            >
              <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <Ionicons name="receipt-outline" size={24} color={Colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="font-bold text-foreground" numberOfLines={1}>
                  {item.code}
                </Text>
                <Text variant="muted" className="mt-0.5 text-xs" numberOfLines={1}>
                  {formatDateTime(item.createdAt)} · {item.method} · {cashier}
                </Text>
                <Text
                  className={`mt-1.5 self-start rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.cls}`}
                >
                  {meta.label}
                </Text>
              </View>
              <View className="items-end">
                <Text className="text-base font-extrabold text-primary">
                  {formatCurrency(item.total)}
                </Text>
                <Text variant="muted" className="mt-0.5 text-xs">
                  {item.items.length} item
                </Text>
              </View>
            </Pressable>
          );
        }}
      />

      <AppBottomSheet
        visible={!!detail}
        onClose={() => setDetail(null)}
        snapPoints={[0.6, 0.92]}
        header={
          detail ? (
            <View className="border-b border-border px-4 pb-3">
              <View className="flex-row items-center justify-between gap-2">
                <Text variant="title" numberOfLines={1} className="flex-1">
                  {detail.code}
                </Text>
                <Text
                  className={`self-start rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_META[detail.status].cls}`}
                >
                  {STATUS_META[detail.status].label}
                </Text>
              </View>
              <Text variant="muted" className="mt-1 text-xs" numberOfLines={1}>
                {formatDateTime(detail.createdAt)} · Kasir {detail.kasirName || detail.cashier} ·{" "}
                {detail.memberName}
              </Text>
            </View>
          ) : null
        }
        footer={
          detail ? (
            <View
              className="gap-2 border-t border-border px-4 pt-3"
              style={{ paddingBottom: insets.bottom + 12 }}
            >
              {detail.status === "completed" ? (
                <GradientButton
                  label={canCancel ? "Batalkan Transaksi" : "Ajukan Pembatalan"}
                  icon="close-circle-outline"
                  colors={[Colors.error, Colors.error]}
                  onPress={() => onCancel(detail)}
                />
              ) : null}
              <Button label="Tutup" variant="outline" onPress={() => setDetail(null)} />
            </View>
          ) : null
        }
      >
        {detail ? (
          <View className="px-4 py-3">
            <Text variant="muted" className="mb-1 text-[11px] font-bold uppercase tracking-wide">
              {detail.items.length} item
            </Text>
            {detail.items.map((it, i) => (
              <View
                key={i}
                className="flex-row items-start justify-between gap-2 border-b border-border/60 py-2"
              >
                <View className="flex-1">
                  <Text numberOfLines={2}>
                    {it.productName} ×{it.qty}
                  </Text>
                  {it.note ? (
                    <Text variant="muted" className="text-xs">
                      {it.note}
                    </Text>
                  ) : null}
                </View>
                <Text className="font-medium text-foreground">{formatCurrency(it.subtotal)}</Text>
              </View>
            ))}

            <View className="mt-3 gap-1.5">
              <Row label="Subtotal" value={formatCurrency(detail.subtotal)} />
              {detail.discount > 0 ? (
                <Row label="Diskon" value={`- ${formatCurrency(detail.discount)}`} />
              ) : null}
              {detail.tax > 0 ? <Row label="PPN" value={formatCurrency(detail.tax)} /> : null}
              <Row label="Total" value={formatCurrency(detail.total)} bold />
              <Row label="Metode" value={detail.method.toUpperCase()} />
              {detail.credit ? <Row label="Pembayaran" value="Kredit (piutang)" /> : null}
              {!detail.synced ? <Row label="Sinkron" value="Menunggu" /> : null}
              {detail.cancelReason ? (
                <Row label="Alasan batal" value={detail.cancelReason} />
              ) : null}
            </View>
          </View>
        ) : null}
      </AppBottomSheet>
    </View>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View className="flex-row items-center justify-between gap-2">
      <Text variant="muted">{label}</Text>
      <Text className={bold ? "font-bold text-foreground" : "text-foreground"}>{value}</Text>
    </View>
  );
}
