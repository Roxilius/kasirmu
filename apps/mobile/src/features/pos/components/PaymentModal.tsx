import { useEffect, useState } from "react";
import { Colors } from "@/src/shared/theme";
import { View, Text, Pressable, ScrollView, TextInput, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatCurrency, groupDigits } from "@kasirmu/format";
import type { IconName } from "@/src/shared/types/icon";
import type { PaymentMethodKey } from "@kasirmu/types";
import type { MidtransPaymentRef, PosTransaction } from "@/src/shared/types/transaction";
import { AppBottomSheet } from "@/src/shared/ui";
import { usePaymentMethods, useMidtransConfig } from "@/src/features/catalog/hooks";
import { useMembers } from "@/src/features/members/hooks";
import { MidtransPaymentPanel } from "@/src/features/payment";
import { usePosStore } from "../store";

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess: (tx: PosTransaction) => void;
}

export default function PaymentModal({ visible, onClose, onSuccess }: Props) {
  const insets = useSafeAreaInsets();
  const paymentMethods = usePaymentMethods();
  const midtransConfig = useMidtransConfig();
  const members = useMembers();
  const pos = usePosStore();
  const totals = pos.totals();
  const isCredit = pos.isCredit;
  const selectedMember = pos.selectedMember ?? members.find((m) => m.name === "Umum") ?? null;

  const [payMethod, setPayMethod] = useState<PaymentMethodKey>("tunai");
  const [cashInput, setCashInput] = useState("");
  /** Aktif saat metode terpilih pakai UI pembayaran custom Midtrans. */
  const [midtransActive, setMidtransActive] = useState(false);

  // Reset state saat sheet tertutup (mis. di-dismiss via backdrop/drag).
  useEffect(() => {
    if (!visible) {
      setCashInput("");
      setPayMethod("tunai");
      setMidtransActive(false);
    }
  }, [visible]);

  const cashAmount = parseInt((cashInput || "").replace(/\D/g, ""), 10) || 0;
  const change = cashAmount - totals.total;
  const quickAmounts: number[] = [totals.total, 50000, 100000, 150000, 200000];

  const selectedConfig = paymentMethods.find((m) => m.key === payMethod);
  // Metode pakai UI Midtrans custom: bukan kredit, bukan tunai, mode "midtrans", & Midtrans aktif.
  const usesMidtrans =
    !isCredit && payMethod !== "tunai" && selectedConfig?.mode === "midtrans" && !!midtransConfig?.enabled;

  /** Commit transaksi (opsional dengan referensi pembayaran Midtrans yang sudah lunas). */
  const commit = (midtrans?: MidtransPaymentRef) => {
    const tx = pos.processPayment(isCredit ? "tunai" : payMethod, cashAmount, midtrans);
    onSuccess(tx);
  };

  const handlePay = () => {
    if (isCredit && !selectedMember?.canCredit) return Alert.alert("Perhatian", "Member tidak bisa kredit");
    if (!isCredit && payMethod === "tunai" && cashAmount < totals.total) return Alert.alert("Perhatian", "Uang yang diberikan kurang");
    // Metode Midtrans → tampilkan panel pembayaran custom; commit setelah lunas.
    if (usesMidtrans) return setMidtransActive(true);
    commit();
  };

  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      header={
        <View className="flex-row items-center justify-between border-b border-neutral-100 px-4 pb-3">
          <Text className="text-lg font-extrabold text-foreground">{isCredit ? "Konfirmasi Utang" : "Proses Pembayaran"}</Text>
          <Pressable onPress={onClose} hitSlop={8}>
            <Ionicons name="close" size={24} color={Colors.textPrimary} />
          </Pressable>
        </View>
      }
      footer={
        !midtransActive ? (
          <View className="border-t border-neutral-100 px-4 pt-3" style={{ paddingBottom: Math.max(12, insets.bottom) }}>
            <Pressable className="overflow-hidden rounded-md" onPress={handlePay}>
              <LinearGradient colors={[Colors.primary, Colors.primaryLight]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 16, gap: 8 }}>
                <Ionicons name="checkmark-circle-outline" size={22} color={Colors.white} />
                <Text className="text-base font-extrabold text-white">{isCredit ? "Catat Utang" : "Konfirmasi Pembayaran"}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        ) : null
      }
    >
      <View style={{ paddingTop: 16, paddingBottom: 16 }}>
        <View>
          <LinearGradient colors={[Colors.primarySoft, Colors.border]} style={{ marginHorizontal: 16, borderRadius: 16, padding: 20, alignItems: "center", marginBottom: 16 }}>
            <Text className="mb-1 text-xs text-neutral-500">{isCredit ? "Total Utang" : "Total Pembayaran"}</Text>
            <Text className="text-[32px] font-extrabold text-primary">{formatCurrency(totals.total)}</Text>
            <Text className="mt-1 text-xs text-neutral-500">
              {pos.cart.length} item · {selectedMember?.name}
            </Text>
          </LinearGradient>

          {!isCredit && !midtransActive && (
            <>
              <Text className="mx-4 mb-2 text-xs font-bold text-neutral-500">Metode Pembayaran</Text>
              <View className="mb-4 flex-row flex-wrap gap-2 px-4">
                {paymentMethods
                  .filter((m) => m.isEnabled)
                  .map((m) => {
                    const on = payMethod === m.key;
                    return (
                      <Pressable key={m.id} className={`min-w-[45%] flex-1 items-center gap-1 rounded-md border-[1.5px] py-3 ${on ? "border-primary bg-primary-100" : "border-border bg-white"}`} onPress={() => setPayMethod(m.key)}>
                        <Ionicons name={m.icon as IconName} size={22} color={on ? Colors.primary : Colors.textSecondary} />
                        <Text className={`text-xs font-semibold ${on ? "text-primary" : "text-neutral-500"}`}>{m.label}</Text>
                      </Pressable>
                    );
                  })}
              </View>

              {payMethod === "tunai" && (
                <View className="mb-4 px-4">
                  <Text className="mb-2 text-xs font-bold text-neutral-500">Uang Diterima</Text>
                  <TextInput
                    className="mb-2 rounded-md border-[1.5px] border-border bg-primary-100 p-3 text-lg font-bold text-foreground"
                    value={groupDigits(cashInput)}
                    onChangeText={(t) => setCashInput(t.replace(/\D/g, ""))}
                    keyboardType="numeric"
                    placeholder="Masukkan nominal"
                    placeholderTextColor={Colors.textLight}
                  />
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
                    {quickAmounts.map((amt, i) => (
                      <Pressable key={i} className="rounded-full border border-border bg-primary-100 px-3.5 py-2" onPress={() => setCashInput(String(amt))}>
                        <Text className="text-xs font-bold text-primary">{i === 0 ? "Uang Pas" : formatCurrency(amt)}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                  {cashAmount > 0 && (
                    <View className={`mt-2 flex-row items-center justify-between rounded-md p-3 ${change >= 0 ? "bg-success-soft" : "bg-danger-soft"}`}>
                      <Text className="text-base font-bold text-foreground">Kembalian</Text>
                      <Text className={`text-lg font-extrabold ${change >= 0 ? "text-success" : "text-danger"}`}>
                        {change >= 0 ? formatCurrency(change) : "Kurang " + formatCurrency(-change)}
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {payMethod === "qris" && !usesMidtrans && (
                <View className="mb-4 items-center px-4">
                  <View className="h-[200px] w-[200px] items-center justify-center rounded-lg border-2 border-dashed border-primary bg-primary-100">
                    <Ionicons name="qr-code" size={120} color={Colors.primary} />
                  </View>
                  <Text className="mt-2 text-xs text-neutral-500">Tunjukkan QR ke pelanggan untuk discan</Text>
                </View>
              )}
              {(payMethod === "kartu" || payMethod === "transfer") && !usesMidtrans && (
                <View className="mx-4 mb-4 flex-row items-start gap-2 rounded-md bg-info-soft p-3">
                  <Ionicons name="information-circle" size={20} color={Colors.info} />
                  <Text className="flex-1 text-xs leading-[18px] text-info">Pastikan pembayaran diterima sebelum konfirmasi.</Text>
                </View>
              )}
              {usesMidtrans && (
                <View className="mx-4 mb-4 flex-row items-start gap-2 rounded-md bg-success-soft p-3">
                  <Ionicons name="shield-checkmark" size={20} color={Colors.primary} />
                  <Text className="flex-1 text-xs leading-[18px] text-primary">Pembayaran diproses via Midtrans. Tekan konfirmasi untuk menampilkan instruksi bayar.</Text>
                </View>
              )}
            </>
          )}

          {midtransActive && midtransConfig && (
            <MidtransPaymentPanel
              method={selectedConfig!}
              amount={totals.total}
              config={midtransConfig}
              onSettled={(ref) => commit(ref)}
              onCancel={() => setMidtransActive(false)}
            />
          )}

          {isCredit && (
            <View className="mx-4 mb-4 flex-row items-start gap-2 rounded-md bg-warning-soft p-3">
              <Ionicons name="alert-circle" size={20} color={Colors.warning} />
              <Text className="flex-1 text-xs leading-[18px] text-warning">Transaksi ini dicatat sebagai utang member dan menambah total piutang.</Text>
            </View>
          )}
        </View>
      </View>
    </AppBottomSheet>
  );
}
