import type { ReactNode } from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/src/shared/theme";
import type { IconName } from "@/src/shared/types/icon";
import { Text } from "./text";

export interface EmptyStateProps {
  icon: IconName;
  title: string;
  message: string;
  /** Tombol aksi opsional, dirender di bawah pesan. */
  action?: ReactNode;
}

/** Kondisi kosong terpusat (ikon + judul + pesan + aksi opsional). Reusable lintas layar. */
export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  return (
    <View className="items-center gap-2 px-8 pt-20">
      <Ionicons name={icon} size={64} color={Colors.textLight} />
      <Text className="mt-2 text-lg font-extrabold text-foreground">{title}</Text>
      <Text variant="muted" className="text-center">
        {message}
      </Text>
      {action ? <View className="mt-4 w-full">{action}</View> : null}
    </View>
  );
}
