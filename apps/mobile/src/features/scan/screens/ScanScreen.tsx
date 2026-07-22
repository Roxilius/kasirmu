import { useRef, useState } from "react";
import { Colors } from "@/src/shared/theme";
import { Pressable, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Button, Text } from "@/src/shared/ui";
import { catalogDao, enrichProduct } from "@/src/features/catalog/hooks";
import { usePosStore } from "@/src/features/pos/store";

export function ScanScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const findByBarcode = catalogDao.getByBarcode;
  const setPendingScan = usePosStore((s) => s.setPendingScan);
  const [scanned, setScanned] = useState(false);
  // Guard sinkron: cegah onBarcodeScanned menyala berkali-kali (router.back ganda → GO_BACK error).
  const handledRef = useRef(false);

  if (!permission) return <View className="flex-1 bg-black" />;

  if (!permission.granted) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-background p-8">
        <Ionicons name="camera-outline" size={48} color={Colors.textLight} />
        <Text variant="muted" className="text-center">
          Izinkan akses kamera untuk memindai barcode produk.
        </Text>
        <Button label="Izinkan Kamera" onPress={requestPermission} />
        <Button label="Kembali" variant="outline" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <CameraView
        style={{ flex: 1 }}
        barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "code128", "qr", "upc_a"] }}
        onBarcodeScanned={
          scanned
            ? undefined
            : ({ data }) => {
                // Guard sinkron: kamera bisa memanggil callback berkali-kali dalam satu frame
                // sebelum state `scanned` ter-update → cegah router.back() ganda (GO_BACK error).
                if (handledRef.current) return;
                const product = findByBarcode(data);
                if (product) {
                  handledRef.current = true;
                  setScanned(true);
                  // Konsisten dengan alur lain: buka ProductDetailModal di kasir, bukan addToCart langsung.
                  setPendingScan(enrichProduct(product));
                  router.back();
                } else {
                  setScanned(true);
                  setTimeout(() => setScanned(false), 1200);
                }
              }
        }
      />
      <View className="absolute inset-x-0 items-center" style={{ top: insets.top + 12 }}>
        <Text className="rounded-full bg-black/60 px-4 py-2 text-white">
          {scanned ? "Barcode tidak ditemukan…" : "Arahkan ke barcode produk"}
        </Text>
      </View>
      <View className="absolute inset-x-0 items-center" style={{ bottom: insets.bottom + 24 }}>
        <Pressable
          onPress={() => router.back()}
          className="h-14 w-14 items-center justify-center rounded-full bg-white"
        >
          <Ionicons name="close" size={28} color={Colors.textPrimary} />
        </Pressable>
      </View>
    </View>
  );
}
