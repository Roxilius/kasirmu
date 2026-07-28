import { useState } from "react";
import { FlatList, Switch, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatDateTime } from "@kasirmu/format";
import type { SyncStatus } from "@kasirmu/types";
import { Button, Card, ScreenHeader, Text } from "@/src/shared/ui";
import { Colors, Shadow } from "@/src/shared/theme";
import { syncNow } from "@/src/sync/engine";
import { canToggleOnline, useSyncStore } from "@/src/stores/sync";

const STATUS_META: Record<SyncStatus, { label: string; cls: string }> = {
  pending: { label: "Menunggu", cls: "bg-warning/10 text-warning" },
  sending: { label: "Mengirim", cls: "bg-primary-100 text-primary" },
  synced: { label: "Tersinkron", cls: "bg-success/10 text-success" },
  needs_review: { label: "Perlu tinjau", cls: "bg-danger/10 text-danger" },
};

export function SyncScreen() {
  const { online, setOnline, outbox, clearSynced } = useSyncStore();
  const [syncing, setSyncing] = useState(false);
  const pending = outbox.filter((e) => e.status === "pending" || e.status === "needs_review");

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader title="Sinkronisasi" subtitle={online ? "Terhubung" : "Mode offline"} />

      <View className="gap-3 p-4">
        <Card className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Ionicons
              name={online ? "cloud-done-outline" : "cloud-offline-outline"}
              size={22}
              color={online ? Colors.success : Colors.warning}
            />
            <View>
              <Text variant="label">{online ? "Online" : "Offline"}</Text>
              <Text variant="muted">{pending.length} item menunggu sinkron</Text>
            </View>
          </View>
          {/* Toggle uji offline hanya di mode demo/mock; mode BE: NetInfo yang menyetir. */}
          {canToggleOnline ? (
            <Switch
              value={online}
              onValueChange={setOnline}
              trackColor={{ true: Colors.primary }}
            />
          ) : null}
        </Card>

        {online && pending.length > 0 ? (
          <Button
            label="Sinkronkan sekarang"
            loading={syncing}
            onPress={() => {
              setSyncing(true);
              void syncNow().finally(() => setSyncing(false));
            }}
          />
        ) : null}
        {outbox.some((e) => e.status === "synced") ? (
          <Button label="Bersihkan yang tersinkron" variant="outline" onPress={clearSynced} />
        ) : null}
      </View>

      <FlatList
        data={outbox}
        keyExtractor={(e) => e.id}
        contentContainerClassName="gap-2 px-4 pb-4"
        ListEmptyComponent={
          <Text variant="muted" className="p-8 text-center">
            Outbox kosong — semua tersinkron.
          </Text>
        }
        renderItem={({ item }) => {
          const meta = STATUS_META[item.status];
          return (
            <View
              style={Shadow.sm}
              className="flex-row items-center justify-between rounded-2xl bg-card p-3"
            >
              <View className="flex-1">
                <Text className="font-semibold">{item.kind}</Text>
                <Text variant="muted">{formatDateTime(item.createdAt)}</Text>
                {item.lastError ? (
                  <Text className="text-xs text-danger">{item.lastError}</Text>
                ) : null}
              </View>
              <Text className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.cls}`}>
                {meta.label}
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
}
