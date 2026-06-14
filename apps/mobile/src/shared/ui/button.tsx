import { ActivityIndicator, Pressable, type PressableProps } from "react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/src/shared/lib/cn";
import { Colors } from "@/src/shared/theme";
import { Text } from "./text";

const buttonVariants = cva(
  "flex-row items-center justify-center rounded-lg active:opacity-90 disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary",
        secondary: "bg-neutral-100",
        outline: "border border-border bg-transparent",
        ghost: "bg-transparent",
        danger: "bg-danger",
      },
      size: {
        sm: "h-9 px-3",
        md: "h-11 px-4",
        lg: "h-14 px-6",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

const labelVariants = cva("text-base font-semibold", {
  variants: {
    variant: {
      primary: "text-primary-foreground",
      secondary: "text-foreground",
      outline: "text-foreground",
      ghost: "text-primary",
      danger: "text-white",
    },
  },
  defaultVariants: { variant: "primary" },
});

export interface ButtonProps
  extends Omit<PressableProps, "children">,
    VariantProps<typeof buttonVariants> {
  label: string;
  loading?: boolean;
  className?: string;
}

export function Button({
  label,
  variant,
  size,
  loading,
  disabled,
  className,
  ...props
}: ButtonProps) {
  return (
    <Pressable
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={Colors.white} />
      ) : (
        <Text className={labelVariants({ variant })}>{label}</Text>
      )}
    </Pressable>
  );
}
