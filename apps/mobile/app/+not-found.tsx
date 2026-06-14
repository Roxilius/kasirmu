import { Link, Stack } from "expo-router";
import { View } from "react-native";
import { Text } from "@/src/shared/ui";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <View className="flex-1 items-center justify-center gap-4 bg-background p-6">
        <Text variant="title">Halaman tidak ditemukan.</Text>
        <Link href="/">
          <Text className="text-primary">Kembali ke beranda</Text>
        </Link>
      </View>
    </>
  );
}
