import { useState, useEffect, useCallback } from "react";
import { Colors } from "@/src/shared/theme";
import { View, Text, Pressable, ScrollView, TextInput, Image } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatCurrency } from "@kasirmu/format";
import { isWholesale } from "@kasirmu/calc";
import { AppBottomSheet } from "@/src/shared/ui";
import { useProducts, useTax, useDiscounts } from "@/src/features/catalog/hooks";
import { useMembers } from "@/src/features/members/hooks";
import { usePosStore, type CartLine } from "../store";

interface Props {
  visible: boolean;
  onClose: () => void;
  onPay: () => void;
  /** Simpan transaksi ke Hold dengan catatan opsional. */
  onHold: (note: string) => void;
}

export default function CartSheet({ visible, onClose, onPay, onHold }: Props) {
  const insets = useSafeAreaInsets();
  const products = useProducts();
  const tax = useTax();
  const discounts = useDiscounts();
  const members = useMembers();
  const pos = usePosStore();
  const {
    cart,
    clearCart,
    updateCartQty,
    removeFromCart,
    discountConfig,
    setDiscountConfig,
    isCredit,
    setIsCredit,
  } = pos;
  const totals = pos.totals();
  const selectedMember = pos.selectedMember ?? members.find((m) => m.name === "Umum") ?? null;
  const availDiscounts = discounts.filter((d) => d.isActive && totals.subtotal >= d.minPurchase);

  const [invalidQtyLines, setInvalidQtyLines] = useState<Record<string, boolean>>({});
  const reportInvalidQty = useCallback((lineId: string, invalid: boolean) => {
    setInvalidQtyLines((prev) => {
      if (!!prev[lineId] === invalid) return prev;
      const next = { ...prev };
      if (invalid) next[lineId] = true;
      else delete next[lineId];
      return next;
    });
  }, []);
  const hasInvalidQty = Object.keys(invalidQtyLines).length > 0;

  // Overlay catatan "Simpan ke Hold" — di dalam sheet (hindari modal bertumpuk).
  const [noteVisible, setNoteVisible] = useState(false);
  const [note, setNote] = useState("");
  const confirmHold = () => {
    onHold(note.trim());
    setNote("");
    setNoteVisible(false);
  };

  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      header={
        <View className="flex-row items-center justify-between border-b border-neutral-100 px-4 pb-3">
          <View>
            <Text className="text-lg font-extrabold text-foreground">Keranjang Belanja</Text>
            <Text className="mt-0.5 text-xs text-neutral-500">
              {cart.length} item · {selectedMember?.name}
            </Text>
          </View>
          <View className="flex-row items-center gap-3">
            {cart.length > 0 && (
              <Pressable
                className="flex-row items-center gap-1 rounded-full bg-danger-soft px-2.5 py-1.5"
                onPress={clearCart}
              >
                <Ionicons name="trash-outline" size={16} color={Colors.error} />
                <Text className="text-xs font-semibold text-danger">Kosongkan</Text>
              </Pressable>
            )}
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>
        </View>
      }
      overlay={
        noteVisible ? (
          <View className="absolute inset-0 items-center justify-center bg-black/50 px-6">
            <Pressable className="absolute inset-0" onPress={() => setNoteVisible(false)} />
            <View className="w-full rounded-xl bg-white p-5">
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="text-lg font-extrabold text-foreground">Simpan Transaksi</Text>
                <Pressable onPress={() => setNoteVisible(false)} hitSlop={8}>
                  <Ionicons name="close" size={24} color={Colors.textPrimary} />
                </Pressable>
              </View>
              <Text className="text-xs text-neutral-500">
                Tambahkan catatan agar mudah dikenali (opsional)
              </Text>
              <TextInput
                className="mt-3 rounded-md border-[1.5px] border-border bg-white p-3 text-base font-semibold text-foreground"
                value={note}
                onChangeText={setNote}
                placeholder="Mis: Pak Budi · ambil dompet"
                placeholderTextColor={Colors.textLight}
              />
              <Pressable
                className="mt-3 items-center rounded-md bg-warning py-3.5 active:opacity-90"
                onPress={confirmHold}
              >
                <Text className="text-base font-extrabold text-white">Simpan ke Hold</Text>
              </Pressable>
            </View>
          </View>
        ) : null
      }
      footer={
        cart.length > 0 ? (
          <View
            className="border-t border-neutral-100"
            style={{ paddingBottom: Math.max(8, insets.bottom) }}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="px-4 pt-2 gap-1.5"
            >
              <Pressable
                className={`rounded-full border-[1.5px] px-3 py-1.5 ${!discountConfig ? "border-secondary bg-secondary" : "border-border bg-white"}`}
                onPress={() => setDiscountConfig(null)}
              >
                <Text
                  className={`text-xs font-bold ${!discountConfig ? "text-white" : "text-neutral-500"}`}
                >
                  Tanpa Diskon
                </Text>
              </Pressable>
              {availDiscounts.map((d) => {
                const on = discountConfig?.id === d.id;
                return (
                  <Pressable
                    key={d.id}
                    className={`rounded-full border-[1.5px] px-3 py-1.5 ${on ? "border-secondary bg-secondary" : "border-border bg-white"}`}
                    onPress={() => setDiscountConfig(d)}
                  >
                    <Text className={`text-xs font-bold ${on ? "text-white" : "text-neutral-500"}`}>
                      {d.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {selectedMember?.canCredit && (
              <Pressable
                className={`mx-4 mt-2 flex-row items-center gap-2 rounded-md p-2 ${isCredit ? "bg-secondary-soft" : "bg-background"}`}
                onPress={() => setIsCredit(!isCredit)}
              >
                <Ionicons
                  name={isCredit ? "checkbox" : "square-outline"}
                  size={20}
                  color={isCredit ? Colors.secondary : Colors.textSecondary}
                />
                <Text className="flex-1 text-xs font-semibold text-foreground">
                  Bayar nanti (utang) — {selectedMember.name}
                </Text>
              </Pressable>
            )}

            <View className="px-4 pt-3">
              <SummaryLine label="Subtotal" val={formatCurrency(totals.subtotal)} />
              {totals.discount > 0 && (
                <SummaryLine
                  label="Diskon"
                  val={`-${formatCurrency(totals.discount)}`}
                  valClass="text-success"
                />
              )}
              {tax.ppnEnabled && (
                <SummaryLine
                  label={tax.ppnMode === "fixed" ? "PPN" : `PPN ${tax.ppnRate}%`}
                  val={formatCurrency(totals.tax)}
                />
              )}
              <View className="mb-3 mt-1 flex-row justify-between border-t-[1.5px] border-border pt-2">
                <Text className="text-lg font-extrabold text-foreground">Total Bayar</Text>
                <Text className="text-lg font-extrabold text-primary">
                  {formatCurrency(totals.total)}
                </Text>
              </View>
              <View className="flex-row gap-2">
                <Pressable
                  className="min-w-[110px] flex-row items-center justify-center gap-1.5 rounded-md border-[1.5px] border-warning bg-warning-soft px-3 py-3.5"
                  onPress={() => setNoteVisible(true)}
                >
                  <Ionicons name="pause" size={18} color={Colors.warning} />
                  <Text className="text-xs font-extrabold text-warning">Simpan Transaksi</Text>
                </Pressable>
                <Pressable
                  className={`flex-1 overflow-hidden rounded-md ${hasInvalidQty ? "opacity-70" : ""}`}
                  onPress={onPay}
                  disabled={hasInvalidQty}
                >
                  <LinearGradient
                    colors={
                      hasInvalidQty
                        ? [Colors.textLight, Colors.border]
                        : [Colors.secondary, Colors.secondaryLight]
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      paddingVertical: 15,
                      gap: 8,
                    }}
                  >
                    <Ionicons name="card-outline" size={20} color={Colors.white} />
                    <Text className="text-base font-extrabold text-white">
                      {isCredit ? "Catat Utang" : "Bayar"}
                    </Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null
      }
    >
      {cart.length === 0 ? (
        <View className="flex-1 items-center justify-center py-9">
          <Ionicons name="cart-outline" size={52} color={Colors.border} />
          <Text className="mt-3 text-base font-bold text-neutral-500">Keranjang kosong</Text>
        </View>
      ) : (
        <View className="px-4">
          {cart.map((item) => {
            const product = products.find((p) => p.id === item.productId);
            const wholesale = isWholesale(product, {
              uomConversionId: item.uomConversionId,
              qty: item.qty,
            });
            return (
              <CartItemRow
                key={item.lineId}
                item={item}
                wholesale={wholesale}
                onChangeQty={updateCartQty}
                onDelete={removeFromCart}
                onInvalidChange={reportInvalidQty}
              />
            );
          })}
        </View>
      )}
    </AppBottomSheet>
  );
}

function SummaryLine({ label, val, valClass }: { label: string; val: string; valClass?: string }) {
  return (
    <View className="mb-1.5 flex-row justify-between">
      <Text className="text-xs text-neutral-500">{label}</Text>
      <Text className={`text-xs font-semibold ${valClass ?? "text-foreground"}`}>{val}</Text>
    </View>
  );
}

function CartItemRow({
  item,
  wholesale,
  onChangeQty,
  onDelete,
  onInvalidChange,
}: {
  item: CartLine;
  wholesale: boolean;
  onChangeQty: (lineId: string, qty: number) => void;
  onDelete: (lineId: string) => void;
  onInvalidChange: (lineId: string, invalid: boolean) => void;
}) {
  const [qtyText, setQtyText] = useState(String(item.qty));
  const parsed = parseInt(qtyText.replace(/\D/g, ""), 10) || 0;
  const qtyInvalid = parsed <= 0;

  useEffect(() => setQtyText(String(item.qty)), [item.qty]);
  useEffect(() => {
    onInvalidChange(item.lineId, qtyInvalid);
    return () => onInvalidChange(item.lineId, false);
  }, [item.lineId, qtyInvalid, onInvalidChange]);

  const handleChangeQty = (t: string) => {
    const digits = t.replace(/\D/g, "");
    setQtyText(digits);
    const next = parseInt(digits, 10);
    if (next > 0 && next !== item.qty) onChangeQty(item.lineId, next);
  };

  // Panel aksi yang tampil saat baris digeser kanan → kiri.
  const renderRightActions = () => (
    <Pressable
      className="my-1 ml-2 w-20 items-center justify-center rounded-md bg-danger"
      onPress={() => onDelete(item.lineId)}
    >
      <Ionicons name="trash" size={22} color={Colors.white} />
      <Text className="mt-0.5 text-[10px] font-bold text-white">Hapus</Text>
    </Pressable>
  );

  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      renderRightActions={renderRightActions}
      onSwipeableOpen={(dir) => dir === "right" && onDelete(item.lineId)}
    >
      <View className="flex-row items-center gap-2.5 border-b border-neutral-100 bg-white py-3">
        <View className="w-8 items-center">
          {item.image ? (
            <Image source={{ uri: item.image }} resizeMode="cover" className="h-7 w-7 rounded" />
          ) : (
            <Ionicons name="cube-outline" size={24} color={Colors.primary} />
          )}
        </View>
        <View className="flex-1">
          <Text className="text-xs font-bold text-foreground" numberOfLines={1}>
            {item.name}
          </Text>
          <Text className="mt-0.5 text-xs text-neutral-500">
            {formatCurrency(item.unitPrice)}{" "}
            {wholesale && <Text className="font-bold text-secondary">· Grosir</Text>}
          </Text>
          {item.note ? (
            <Text className="mt-px text-[10px] italic text-neutral-400">“{item.note}”</Text>
          ) : null}
          {qtyInvalid && (
            <Text className="mt-0.5 text-[10px] font-bold text-danger">
              Jumlah tidak boleh kosong atau 0
            </Text>
          )}
        </View>
        <View className="flex-row items-center gap-1.5">
          <Pressable
            className={`h-[30px] w-[30px] items-center justify-center rounded-full border-[1.5px] ${item.qty <= 1 ? "border-border" : "border-primary"}`}
            disabled={item.qty <= 1}
            onPress={() => onChangeQty(item.lineId, item.qty - 1)}
          >
            <Ionicons
              name="remove"
              size={15}
              color={item.qty <= 1 ? Colors.border : Colors.primary}
            />
          </Pressable>
          <TextInput
            className={`min-w-10 rounded-sm border-[1.5px] px-0.5 py-1 text-center text-base font-extrabold text-foreground ${qtyInvalid ? "border-danger bg-danger-soft" : "border-border bg-white"}`}
            value={qtyText}
            onChangeText={handleChangeQty}
            keyboardType="number-pad"
            returnKeyType="done"
            selectTextOnFocus
            maxLength={4}
          />
          <Pressable
            className="h-[30px] w-[30px] items-center justify-center rounded-full border-[1.5px] border-primary bg-primary"
            onPress={() => onChangeQty(item.lineId, item.qty + 1)}
          >
            <Ionicons name="add" size={15} color={Colors.white} />
          </Pressable>
        </View>
        <Text className="min-w-[70px] text-right text-xs font-extrabold text-primary">
          {formatCurrency(item.subtotal)}
        </Text>
      </View>
    </ReanimatedSwipeable>
  );
}
