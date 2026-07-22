import { Pressable, View, type PressableProps } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { cn } from "@/src/shared/lib/cn";
import { Colors } from "@/src/shared/theme";
import { Text } from "./text";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

export interface GradientButtonProps extends Omit<PressableProps, "children"> {
  label: string;
  icon?: IoniconName;
  /** Posisi ikon relatif terhadap label; default kanan. */
  iconPosition?: "left" | "right";
  /** Stop gradien; default coral (CTA sekunder). Pakai mint untuk aksi utama. */
  colors?: readonly [string, string, ...string[]];
  disabled?: boolean;
  className?: string;
}

export function GradientButton({
  label,
  icon,
  iconPosition = "right",
  colors = [Colors.secondary, Colors.secondaryLight],
  disabled,
  className,
  ...props
}: GradientButtonProps) {
  const iconNode = icon ? (
    <View>
      <Ionicons name={icon} size={20} color={Colors.white} />
    </View>
  ) : null;
  return (
    <Pressable
      disabled={disabled}
      className={cn("overflow-hidden rounded-md active:opacity-90", className)}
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
        {iconPosition === "left" ? iconNode : null}
        <Text className="text-base font-extrabold text-white">{label}</Text>
        {iconPosition === "right" ? iconNode : null}
      </LinearGradient>
    </Pressable>
  );
}
