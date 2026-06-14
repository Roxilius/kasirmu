import { Pressable, View, type PressableProps } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { Colors } from "@/src/shared/theme";
import { Text } from "./text";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

export interface GradientButtonProps extends Omit<PressableProps, "children"> {
  label: string;
  icon?: IoniconName;
  /** Stop gradien; default coral (CTA sekunder). Pakai mint untuk aksi utama. */
  colors?: readonly [string, string, ...string[]];
  disabled?: boolean;
}

export function GradientButton({
  label,
  icon,
  colors = [Colors.secondary, Colors.secondaryLight],
  disabled,
  ...props
}: GradientButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      className="overflow-hidden rounded-md active:opacity-90"
      {...props}
    >
      <LinearGradient
        colors={disabled ? [Colors.border, Colors.border] : colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          paddingVertical: 15,
        }}
      >
        <Text className="text-base font-extrabold text-white">{label}</Text>
        {icon ? (
          <View>
            <Ionicons name={icon} size={20} color={Colors.white} />
          </View>
        ) : null}
      </LinearGradient>
    </Pressable>
  );
}
