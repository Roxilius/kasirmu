import { Image, Pressable, ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { formatCurrency } from "@kasirmu/format";
import { Colors } from "@/src/shared/theme";
import { Card, ScreenHeader, Text } from "@/src/shared/ui";
import { usePosStore, type HeldOrder } from "@/src/stores/pos";

export function HoldScreen() {
  const router = useRouter();
  const heldOrders = usePosStore((s) => s.heldOrders);
  const resume = usePosStore((s) => s.resumeHeldOrder);
  const remove = usePosStore((s) => s.deleteHeldOrder);
  const setPendingCheckout = usePosStore((s) => s.setPendingCheckout);

  const onEdit = (h: HeldOrder) => {
    if (resume(h.id)) router.navigate("/kasir");
  };
  const onPay = (h: HeldOrder) => {
    if (resume(h.id)) {
      setPendingCheckout(true);
      router.navigate("/kasir");
    }
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title="Transaksi Tersimpan"
        subtitle={`${heldOrders.length} transaksi di-hold`}
      />
      {heldOrders.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-3 p-8">
          <Ionicons name="pause-circle-outline" size={48} color={Colors.textLight} />
          <Text variant="muted">Belum ada transaksi yang ditahan.</Text>
        </View>
      ) : (
        <ScrollView contentContainerClassName="gap-3 p-4">
          {heldOrders.map((h) => (
            <HoldCard
              key={h.id}
              order={h}
              onEdit={() => onEdit(h)}
              onPay={() => onPay(h)}
              onDelete={() => remove(h.id)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function HoldCard({
  order,
  onEdit,
  onPay,
  onDelete,
}: {
  order: HeldOrder;
  onEdit: () => void;
  onPay: () => void;
  onDelete: () => void;
}) {
  const time = new Date(order.heldAt).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <Card className="gap-3 border-l-4 border-warning">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5 self-start rounded-full bg-warning-soft px-2.5 py-1">
          <Ionicons name="pause-circle" size={14} color={Colors.warning} />
          <Text className="text-xs font-extrabold text-warning">{order.code}</Text>
        </View>
        <Text variant="muted">{time}</Text>
      </View>

      {order.note ? (
        <View className="flex-row items-center gap-2 rounded-md bg-primary-100 px-3 py-2">
          <Ionicons name="bookmark-outline" size={14} color={Colors.textSecondary} />
          <Text className="flex-1 text-xs italic text-foreground" numberOfLines={1}>
            {order.note}
          </Text>
        </View>
      ) : null}

      <View className="flex-row flex-wrap gap-2">
        {order.items.map((item) => (
          <View
            key={item.lineId}
            className="flex-row items-center gap-1 rounded-full bg-primary-100 px-2 py-1"
          >
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                resizeMode="cover"
                className="h-5 w-5 rounded-full"
              />
            ) : (
              <Ionicons name="cube-outline" size={14} color={Colors.primary} />
            )}
            <Text className="text-xs font-bold text-primary">×{item.qty}</Text>
          </View>
        ))}
      </View>

      <View className="flex-row items-center justify-between border-t border-neutral-100 pt-3">
        <View className="flex-row items-center gap-3">
          <View className="flex-row items-center gap-1">
            <Ionicons name="person-outline" size={14} color={Colors.textSecondary} />
            <Text variant="muted">{order.member?.name ?? "Umum"}</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Ionicons name="cube-outline" size={14} color={Colors.textSecondary} />
            <Text variant="muted">{order.items.length} item</Text>
          </View>
        </View>
        <Text className="text-lg font-extrabold text-primary">{formatCurrency(order.total)}</Text>
      </View>

      <View className="flex-row gap-2">
        <Pressable
          className="flex-row items-center justify-center gap-1.5 rounded-lg border border-danger bg-danger-soft px-3 py-2.5 active:opacity-80"
          onPress={onDelete}
        >
          <Ionicons name="trash-outline" size={16} color={Colors.error} />
          <Text className="text-sm font-bold text-danger">Hapus</Text>
        </Pressable>
        <Pressable
          className="flex-row items-center justify-center gap-1.5 rounded-lg border border-primary bg-primary-100 px-3 py-2.5 active:opacity-80"
          onPress={onEdit}
        >
          <Ionicons name="create-outline" size={16} color={Colors.primary} />
          <Text className="text-sm font-bold text-primary">Edit</Text>
        </Pressable>
        <Pressable className="flex-1 overflow-hidden rounded-lg active:opacity-90" onPress={onPay}>
          <LinearGradient
            colors={[Colors.primary, Colors.primaryLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              paddingVertical: 11,
            }}
          >
            <Ionicons name="card-outline" size={16} color={Colors.white} />
            <Text className="text-sm font-bold text-white">Bayar</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </Card>
  );
}
