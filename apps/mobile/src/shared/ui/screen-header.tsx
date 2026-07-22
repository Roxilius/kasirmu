import type { ReactNode } from "react";
import { Pressable, StatusBar, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { gradients } from "@kasirmu/theme";
import { Colors } from "@/src/shared/theme";
import { Text } from "./text";

export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
}

/**
 * Header gradien "Mint Breeze" khas KasirMu.
 * Responsif: hormati safe-area (notch/landscape kiri-kanan), batasi font-scale
 * sistem agar layout tak pecah, dan truncate judul/subtitle yang panjang.
 */
export function ScreenHeader({ title, subtitle, onBack, right }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={gradients.mint}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={{
        paddingTop: insets.top + 8,
        paddingBottom: 18,
        paddingLeft: insets.left + 16,
        paddingRight: insets.right + 16,
      }}
    >
      <StatusBar barStyle="light-content" />
      <View className="flex-row items-center gap-3">
        {onBack ? (
          <Pressable
            onPress={onBack}
            hitSlop={8}
            className="h-9 w-9 items-center justify-center rounded-full bg-white/20 active:opacity-80"
          >
            <Ionicons name="arrow-back" size={22} color={Colors.white} />
          </Pressable>
        ) : null}
        <View className="flex-1">
          <Text
            className="text-xl font-extrabold text-white"
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text className="text-xs text-white/80" numberOfLines={1} maxFontSizeMultiplier={1.3}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {right}
      </View>
    </LinearGradient>
  );
}
