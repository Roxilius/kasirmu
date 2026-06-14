import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Alert, Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/src/shared/theme";
import { Button, Input, Text } from "@/src/shared/ui";
import { useLogin, useRememberedEmail } from "../hooks";

const formSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
  rememberMe: z.boolean(),
});
type FormValues = z.infer<typeof formSchema>;

export function LoginScreen() {
  const login = useLogin();
  const rememberedEmail = useRememberedEmail();
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "", rememberMe: true },
  });

  // Prefill email bila sebelumnya "ingat saya" aktif.
  useEffect(() => {
    const email = rememberedEmail.get();
    if (email) setValue("email", email);
  }, [rememberedEmail, setValue]);

  const onSubmit = ({ rememberMe, ...credentials }: FormValues) => {
    rememberedEmail.remember(credentials.email, rememberMe);
    login.mutate(
      { ...credentials, platform: "mobile", rememberMe },
      { onError: (e) => Alert.alert("Gagal masuk", (e as Error).message) },
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 justify-center gap-6 px-6">
        <View className="gap-1">
          <Text variant="heading">KasirMu</Text>
          <Text variant="muted">Masuk untuk mulai bertransaksi</Text>
        </View>

        <View className="gap-4">
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Email"
                autoCapitalize="none"
                keyboardType="email-address"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Password"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="rememberMe"
            render={({ field: { onChange, value } }) => (
              <Pressable
                onPress={() => onChange(!value)}
                className="flex-row items-center gap-2 self-start py-1 active:opacity-70"
              >
                <Ionicons
                  name={value ? "checkbox" : "square-outline"}
                  size={20}
                  color={value ? Colors.primary : Colors.textLight}
                />
                <Text variant="muted">Ingat saya</Text>
              </Pressable>
            )}
          />
        </View>

        <Button
          label="Masuk"
          loading={login.isPending}
          onPress={handleSubmit(onSubmit)}
        />
      </View>
    </SafeAreaView>
  );
}
