import { Text as RNText, type TextProps } from "react-native";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/src/shared/lib/cn";

const textVariants = cva("text-foreground", {
  variants: {
    variant: {
      body: "text-base",
      muted: "text-sm text-muted-foreground",
      title: "text-xl font-semibold",
      heading: "text-2xl font-bold",
      label: "text-sm font-medium",
    },
  },
  defaultVariants: { variant: "body" },
});

export interface UIThemedTextProps extends TextProps, VariantProps<typeof textVariants> {
  className?: string;
}

export function Text({ className, variant, ...props }: UIThemedTextProps) {
  return <RNText className={cn(textVariants({ variant }), className)} {...props} />;
}
