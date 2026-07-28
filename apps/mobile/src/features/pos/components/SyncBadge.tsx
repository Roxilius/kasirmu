import { Pressable, Text, View } from "react-native";
import { Colors } from "@/src/shared/theme";
import { Ionicons } from "@expo/vector-icons";
import type { IconName } from "@/src/shared/types/icon";
import { useSyncStore } from "@/src/stores/sync";

type SyncColor = "green" | "yellow" | "amber" | "red";

const MAP: Record<SyncColor, { bg: string; icon: IconName }> = {
  green: { bg: Colors.successLight, icon: "cloud-done-outline" },
  yellow: { bg: Colors.warningLight, icon: "cloud-upload-outline" },
  amber: { bg: Colors.warningLight, icon: "warning-outline" },
  red: { bg: Colors.errorLight, icon: "cloud-offline-outline" },
};

export default function SyncBadge({ onPress }: { onPress?: () => void }) {
  const online = useSyncStore((s) => s.online);
  const outbox = useSyncStore((s) => s.outbox);
  const count = outbox.filter((e) => e.status === "pending" || e.status === "needs_review").length;
  const needsReview = outbox.some((e) => e.status === "needs_review");

  const color: SyncColor = !online ? "red" : needsReview ? "amber" : count > 0 ? "yellow" : "green";
  const m = MAP[color];

  return (
    <Pressable
      className="relative h-9 w-9 items-center justify-center rounded-full"
      style={{ backgroundColor: m.bg }}
      onPress={onPress}
    >
      <Ionicons name={m.icon} size={14} color={Colors.white} />
      {count > 0 && (
        <View className="absolute -right-0.5 -top-0.5 h-4 min-w-4 items-center justify-center rounded-lg bg-danger px-0.5">
          <Text className="text-[9px] font-extrabold text-white">{count}</Text>
        </View>
      )}
    </Pressable>
  );
}
