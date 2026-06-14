import { forwardRef } from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import { cn } from "@/src/shared/lib/cn";
import { Colors } from "@/src/shared/theme";
import { Text } from "./text";

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  className?: string;
  containerClassName?: string;
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, className, containerClassName, ...props },
  ref,
) {
  return (
    <View className={cn("gap-1", containerClassName)}>
      {label ? <Text variant="label">{label}</Text> : null}
      <TextInput
        ref={ref}
        placeholderTextColor={Colors.textLight}
        className={cn(
          "h-11 rounded-lg border border-border bg-card px-3 text-base text-foreground",
          error && "border-danger",
          className,
        )}
        {...props}
      />
      {error ? (
        <Text className="text-xs text-danger" variant="muted">
          {error}
        </Text>
      ) : null}
    </View>
  );
});
