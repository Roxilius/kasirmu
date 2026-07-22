import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { cn } from "@/src/shared/lib/cn";
import { Colors, Shadow } from "@/src/shared/theme";
import { GradientButton, Text } from "@/src/shared/ui";
import { useLogin, useRememberedEmail } from "../hooks";

const formSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
  rememberMe: z.boolean(),
});
type FormValues = z.infer<typeof formSchema>;

/** Kelas baris input ber-ikon (fill mint) — error mengubah warna border. */
const fieldRow = (hasError: boolean) =>
  cn(
    "h-12 flex-row items-center gap-2.5 rounded-xl border bg-primary-100 px-3.5",
    hasError ? "border-danger" : "border-primary-200",
  );

export function LoginScreen() {
  const { height } = useWindowDimensions();
  // Layar pendek (HP kecil / landscape) → rapatkan header & avatar agar muat tanpa scroll berlebih.
  const compact = height < 720;
  const login = useLogin();
  const rememberedEmail = useRememberedEmail();
  const [showPassword, setShowPassword] = useState(false);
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
    <LinearGradient
      colors={[Colors.gradientStart, Colors.gradientMid, Colors.gradientEnd]}
      style={{ flex: 1 }}
    >
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          {/* ScrollView hanya agar konten naik saat keyboard muncul / layar kecil. Bounce & */}
          {/* over-scroll dimatikan supaya TIDAK terasa bisa di-drag saat konten sudah muat. */}
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingVertical: 16 }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            bounces={false}
            alwaysBounceVertical={false}
            overScrollMode="never"
          >
            {/* Kontainer ter-center & dibatasi lebar → tak melebar di tablet/landscape; gutter di HP. */}
            <View className="w-full self-center px-5" style={{ maxWidth: 460 }}>
              {/* Header brand */}
              <View className={cn("items-center", compact ? "gap-1.5 py-5" : "gap-3 py-9")}>
                <View
                  className={cn(
                    "items-center justify-center rounded-full bg-white",
                    compact ? "h-16 w-16" : "h-24 w-24",
                  )}
                  style={Shadow.md}
                >
                  <Ionicons name="storefront" size={compact ? 32 : 44} color={Colors.primary} />
                </View>
                <Text
                  className={cn("font-extrabold text-white", compact ? "text-3xl" : "text-4xl")}
                  maxFontSizeMultiplier={1.3}
                >
                  KasirMu
                </Text>
                <Text className="text-base text-white/90" maxFontSizeMultiplier={1.3}>
                  POS Mobile · Kasir
                </Text>
              </View>

              {/* Kartu form */}
              <View className="rounded-[28px] bg-card px-6 py-7" style={Shadow.lg}>
                <Text
                  className="text-center text-2xl font-bold text-foreground"
                  maxFontSizeMultiplier={1.3}
                >
                  Selamat Datang
                </Text>

                <View className="mt-6 gap-4">
                  <Controller
                    control={control}
                    name="email"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <View className="gap-1.5">
                        <Text variant="label">Email</Text>
                        <View className={fieldRow(!!errors.email)}>
                          <Ionicons name="mail-outline" size={20} color={Colors.primary} />
                          <TextInput
                            className="flex-1 text-base text-foreground"
                            placeholder="nama@toko.id"
                            placeholderTextColor={Colors.textLight}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            value={value}
                            onChangeText={onChange}
                            onBlur={onBlur}
                          />
                        </View>
                        {errors.email ? (
                          <Text className="text-xs text-danger" variant="muted">
                            {errors.email.message}
                          </Text>
                        ) : null}
                      </View>
                    )}
                  />

                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <View className="gap-1.5">
                        <Text variant="label">Password</Text>
                        <View className={fieldRow(!!errors.password)}>
                          <Ionicons name="lock-closed-outline" size={20} color={Colors.primary} />
                          <TextInput
                            className="flex-1 text-base text-foreground"
                            placeholder="Masukkan password"
                            placeholderTextColor={Colors.textLight}
                            secureTextEntry={!showPassword}
                            value={value}
                            onChangeText={onChange}
                            onBlur={onBlur}
                          />
                          <Pressable
                            onPress={() => setShowPassword((v) => !v)}
                            hitSlop={8}
                            className="active:opacity-60"
                            accessibilityLabel={
                              showPassword ? "Sembunyikan password" : "Tampilkan password"
                            }
                          >
                            <Ionicons
                              name={showPassword ? "eye-off-outline" : "eye-outline"}
                              size={20}
                              color={Colors.textLight}
                            />
                          </Pressable>
                        </View>
                        {errors.password ? (
                          <Text className="text-xs text-danger" variant="muted">
                            {errors.password.message}
                          </Text>
                        ) : null}
                      </View>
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

                  <GradientButton
                    label={login.isPending ? "Memproses…" : "Masuk"}
                    icon="log-in-outline"
                    iconPosition="left"
                    disabled={login.isPending}
                    onPress={handleSubmit(onSubmit)}
                    className="mt-1 rounded-xl"
                  />
                </View>
              </View>

              {/* Footer */}
              <Text className="py-6 text-center text-xs text-white/70" maxFontSizeMultiplier={1.3}>
                © 2026 KasirMu Mobile v1.0
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}
