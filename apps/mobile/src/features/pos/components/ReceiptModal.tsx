import { View, Text, Pressable, Modal, ScrollView, Alert } from "react-native";
import { Colors } from "@/src/shared/theme";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatCurrency } from "@kasirmu/format";
import { gradients } from "@kasirmu/theme";
import type { PosTransaction } from "@/src/shared/types/transaction";

function Row({ label, val, valClass }: { label: string; val?: string; valClass?: string }) {
  return (
    <View className="flex-row justify-between border-b border-neutral-100 py-2">
      <Text className="text-xs text-neutral-500">{label}</Text>
      <Text className={`text-xs font-bold ${valClass ?? "text-foreground"}`}>{val}</Text>
    </View>
  );
}

export default function ReceiptModal({ receipt, onClose }: { receipt: PosTransaction | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={!!receipt} transparent animationType="fade">
      <View className="flex-1 bg-black/50" style={{ paddingLeft: insets.left, paddingRight: insets.right }}>
        <ScrollView contentContainerClassName="grow justify-center px-6 py-6" showsVerticalScrollIndicator={false}>
          <View className="overflow-hidden rounded-xl bg-white">
            <LinearGradient colors={gradients.mint} style={{ alignItems: "center", paddingVertical: 24, paddingTop: 32 }}>
              <View className="mb-3 h-[68px] w-[68px] items-center justify-center rounded-full bg-white">
                <Ionicons name="checkmark" size={36} color={Colors.primary} />
              </View>
              <Text className="mb-1 text-xl font-extrabold text-white">{receipt?.credit ? "Utang Tercatat!" : "Pembayaran Berhasil!"}</Text>
              <Text className="text-xs text-white/80">{receipt?.code}</Text>
            </LinearGradient>
            <View className="p-5">
              <Row label="Total" val={formatCurrency(receipt?.total || 0)} />
              <Row label="Metode" val={receipt?.credit ? "Utang (Kredit)" : receipt?.method} />
              {receipt?.method === "tunai" && (receipt?.change ?? 0) > 0 && <Row label="Kembalian" val={formatCurrency(receipt?.change ?? 0)} valClass="text-success" />}
              <Row label="Pelanggan" val={receipt?.memberName} />
              {!receipt?.synced && <Row label="Status" val="Menunggu sinkron" valClass="text-warning" />}
              <View className="mt-5 flex-row gap-2">
                <Pressable className="flex-1 flex-row items-center justify-center gap-1.5 rounded-md border-[1.5px] border-primary py-3" onPress={() => Alert.alert("Cetak Struk", "Mock: mengirim ke printer thermal Bluetooth…")}>
                  <Ionicons name="print-outline" size={18} color={Colors.primary} />
                  <Text className="text-xs font-bold text-primary">Cetak / Share</Text>
                </Pressable>
                <Pressable className="flex-1 items-center rounded-md bg-primary py-3.5 active:opacity-90" onPress={onClose}>
                  <Text className="text-xs font-extrabold text-white">Transaksi Baru</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
