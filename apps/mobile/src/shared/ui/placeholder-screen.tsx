import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/src/shared/theme";
import { ScreenHeader } from "./screen-header";
import { Text } from "./text";

/** Layar sementara saat fitur sedang dimigrasikan dari mobile lama. */
export function PlaceholderScreen({ title, note }: { title: string; note?: string }) {
  return (
    <View className="flex-1 bg-background">
      <ScreenHeader title={title} />
      <View className="flex-1 items-center justify-center gap-3 p-8">
        <Ionicons name="construct-outline" size={48} color={Colors.textLight} />
        <Text variant="muted" className="text-center">
          {note ?? "Fitur ini sedang dimigrasikan ke arsitektur baru."}
        </Text>
      </View>
    </View>
  );
}
