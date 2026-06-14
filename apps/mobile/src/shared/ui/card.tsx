import { View, type ViewProps } from "react-native";
import { cn } from "@/src/shared/lib/cn";
import { Shadow } from "@/src/shared/theme";

/** Kartu putih dengan sudut & shadow Mint Breeze (selaras app lama). */
export function Card({ className, style, ...props }: ViewProps & { className?: string }) {
  return (
    <View
      className={cn("rounded-2xl bg-card p-4", className)}
      style={[Shadow.sm, style]}
      {...props}
    />
  );
}
