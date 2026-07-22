import { useState } from "react";
import { Colors } from "@/src/shared/theme";
import {
  View,
  Text,
  Pressable,
  Modal,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { catalogDao, enrichProduct, type CatalogProduct } from "@/src/features/catalog/hooks";

interface ScanModalProps {
  visible: boolean;
  onClose: () => void;
  onProduct: (product: CatalogProduct) => void;
}

export default function ScanModal({ visible, onClose, onProduct }: ScanModalProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const findProductByBarcode = catalogDao.getByBarcode;
  const [scanInput, setScanInput] = useState("");

  const handleScan = () => {
    const code = scanInput.trim();
    if (!code) return Alert.alert("Error", "Masukkan kode barcode");
    const product = findProductByBarcode(code);
    if (!product) return Alert.alert("Tidak Ditemukan", `Barcode ${code} tidak cocok`);
    onProduct(enrichProduct(product));
    setScanInput("");
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        style={{ flex: 1, paddingLeft: insets.left, paddingRight: insets.right }}
        className="bg-black/50"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerClassName="grow justify-center px-6 py-6"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="rounded-xl bg-white p-5">
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-lg font-extrabold text-foreground">Scan Barcode Produk</Text>
              <Pressable
                onPress={() => {
                  onClose();
                  setScanInput("");
                }}
              >
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>
            <Pressable
              className="mb-3 h-40 items-center justify-center rounded-lg border-2 border-dashed border-primary bg-primary-100"
              onPress={() => {
                onClose();
                router.push("/scan");
              }}
            >
              <Ionicons name="barcode-outline" size={72} color={Colors.primary} />
              <View className="mt-1.5 h-0.5 w-[140px] bg-danger" />
              <Text className="mt-2 text-xs text-neutral-500">
                Ketuk untuk scan kamera, atau ketik manual
              </Text>
            </Pressable>
            <View className="flex-row items-center gap-2">
              <TextInput
                className="flex-1 rounded-md border-[1.5px] border-border bg-white p-3 text-base font-semibold text-foreground"
                value={scanInput}
                onChangeText={setScanInput}
                placeholder="Ketik / scan kode barcode"
                placeholderTextColor={Colors.textLight}
                keyboardType="default"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                onSubmitEditing={handleScan}
                submitBehavior="submit"
              />
              <Pressable
                className="items-center justify-center rounded-md bg-primary px-4 py-3 active:opacity-90"
                onPress={handleScan}
              >
                <Ionicons name="search" size={20} color={Colors.white} />
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
