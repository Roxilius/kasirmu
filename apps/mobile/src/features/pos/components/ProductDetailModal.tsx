import { useState, useEffect } from "react";
import { Colors } from "@/src/shared/theme";
import { View, Text, Pressable, TextInput, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatCurrency } from "@kasirmu/format";
import { effectiveUnitPrice, effectiveUnitCost, isWholesale } from "@kasirmu/calc";
import { AppBottomSheet } from "@/src/shared/ui";
import type { CatalogProduct } from "@/src/queries/catalog";
import type { LineOptions } from "@/src/stores/pos";

interface Props {
  product: CatalogProduct | null;
  onClose: () => void;
  onAdd: (product: CatalogProduct, opts: LineOptions) => void;
  canViewCost: boolean;
}

export default function ProductDetailModal({ product, onClose, onAdd, canViewCost }: Props) {
  const insets = useSafeAreaInsets();
  // Tahan data produk terakhir selama animasi tutup (product jadi null lebih dulu).
  const [data, setData] = useState<CatalogProduct | null>(null);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [uomId, setUomId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [qtyText, setQtyText] = useState("1");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (product) {
      setData(product);
      setVariantId(product.variants?.length ? product.variants[0]!.id : null);
      setUomId(null);
      setQty(1);
      setQtyText("1");
      setNote("");
    }
  }, [product]);
  useEffect(() => setQtyText(String(qty)), [qty]);

  const handleChangeQty = (t: string) => {
    const digits = t.replace(/\D/g, "");
    setQtyText(digits);
    setQty(parseInt(digits, 10) || 0);
  };
  const qtyInvalid = qty <= 0;

  const unitPrice = data ? effectiveUnitPrice(data, { variantId, uomConversionId: uomId, qty }) : 0;
  const unitCost = data ? effectiveUnitCost(data, { variantId, uomConversionId: uomId }) : 0;
  const wholesale = data ? isWholesale(data, { variantId, uomConversionId: uomId, qty }) : false;
  const needsVariant = (data?.variants.length ?? 0) > 1;
  const basePrice =
    (data?.variants.find((v) => v.id === variantId) ?? data?.variants[0])?.hargaJual ?? 0;

  const chip = (on: boolean) =>
    `rounded-md border-[1.5px] px-3 py-2 ${on ? "border-primary bg-primary-100" : "border-border bg-white"}`;
  const chipText = (on: boolean) =>
    `text-xs font-semibold ${on ? "text-primary" : "text-neutral-500"}`;

  return (
    <AppBottomSheet
      visible={!!product}
      onClose={onClose}
      header={
        data ? (
          <View className="flex-row items-center justify-between border-b border-neutral-100 px-4 pb-3">
            <View className="flex-1 flex-row items-center gap-2.5">
              {data.image ? (
                <Image
                  source={{ uri: data.image }}
                  resizeMode="cover"
                  className="h-10 w-10 rounded-md"
                />
              ) : (
                <Ionicons name="cube-outline" size={30} color={Colors.primary} />
              )}
              <View className="flex-1">
                <Text className="text-lg font-extrabold text-foreground" numberOfLines={1}>
                  {data.name}
                </Text>
                <Text className="mt-0.5 text-xs text-neutral-500">
                  Stok: {data.stokSaat}
                  {canViewCost ? ` · HPP ${formatCurrency(unitCost)}` : ""}
                </Text>
              </View>
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </Pressable>
          </View>
        ) : null
      }
      footer={
        data ? (
          <View
            className="flex-row items-center justify-between gap-3 border-t border-neutral-100 px-4 pt-3"
            style={{ paddingBottom: Math.max(8, insets.bottom) }}
          >
            <View>
              <Text className="text-[10px] text-neutral-500">Subtotal</Text>
              <Text className="text-lg font-extrabold text-primary">
                {formatCurrency(unitPrice * qty)}
              </Text>
            </View>
            <Pressable
              className={`flex-1 overflow-hidden rounded-md ${qtyInvalid ? "opacity-70" : ""}`}
              onPress={() =>
                onAdd(data, {
                  variantId: needsVariant ? variantId : null,
                  uomConversionId: uomId,
                  qty,
                  note,
                })
              }
              disabled={qtyInvalid}
            >
              <LinearGradient
                colors={
                  qtyInvalid
                    ? [Colors.textLight, Colors.border]
                    : [Colors.primary, Colors.primaryLight]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  paddingVertical: 15,
                }}
              >
                <Ionicons name="cart" size={20} color={Colors.white} />
                <Text className="text-base font-extrabold text-white">Tambah</Text>
              </LinearGradient>
            </Pressable>
          </View>
        ) : null
      }
    >
      {data ? (
        <View className="px-4 pb-4">
          {needsVariant && (
            <>
              <Text className="mb-2 mt-3 text-[10px] font-extrabold uppercase tracking-wide text-neutral-500">
                Varian *
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {data.variants.map((v) => (
                  <Pressable
                    key={v.id}
                    className={chip(variantId === v.id)}
                    onPress={() => setVariantId(v.id)}
                  >
                    <Text className={chipText(variantId === v.id)}>
                      {v.name} ({formatCurrency(v.hargaJual)})
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
          {data.uomConversions?.length > 0 && (
            <>
              <Text className="mb-2 mt-3 text-[10px] font-extrabold uppercase tracking-wide text-neutral-500">
                Satuan Jual
              </Text>
              <View className="flex-row flex-wrap gap-2">
                <Pressable className={chip(!uomId)} onPress={() => setUomId(null)}>
                  <Text className={chipText(!uomId)}>Satuan ({formatCurrency(basePrice)})</Text>
                </Pressable>
                {data.uomConversions.map((u) => (
                  <Pressable
                    key={u.id}
                    className={chip(uomId === u.id)}
                    onPress={() => setUomId(u.id)}
                  >
                    <Text className={chipText(uomId === u.id)}>
                      {u.name} ({formatCurrency(u.hargaJual)})
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
          <Text className="mb-2 mt-3 text-[10px] font-extrabold uppercase tracking-wide text-neutral-500">
            Jumlah
          </Text>
          <View className="flex-row items-center gap-3">
            <Pressable
              className="h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-primary"
              onPress={() => setQty(Math.max(1, qty - 1))}
            >
              <Ionicons name="remove" size={22} color={Colors.primary} />
            </Pressable>
            <TextInput
              className={`min-w-16 rounded-md border-[1.5px] px-1 py-1.5 text-center text-2xl font-extrabold text-foreground ${qtyInvalid ? "border-danger bg-danger-soft" : "border-border bg-white"}`}
              value={qtyText}
              onChangeText={handleChangeQty}
              keyboardType="number-pad"
              returnKeyType="done"
              selectTextOnFocus
              maxLength={4}
            />
            <Pressable
              className="h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-primary bg-primary"
              onPress={() => setQty(qty + 1)}
            >
              <Ionicons name="add" size={22} color={Colors.white} />
            </Pressable>
            {wholesale && (
              <View className="ml-auto rounded-full bg-secondary-soft px-2.5 py-1">
                <Text className="text-xs font-extrabold text-secondary">Harga grosir</Text>
              </View>
            )}
          </View>
          {qtyInvalid && (
            <Text className="mt-2 text-xs font-semibold text-danger">
              Jumlah tidak boleh kosong atau 0
            </Text>
          )}
          <Text className="mb-2 mt-3 text-[10px] font-extrabold uppercase tracking-wide text-neutral-500">
            Catatan
          </Text>
          <TextInput
            className="rounded-md border-[1.5px] border-border bg-white p-3 text-xs text-foreground"
            value={note}
            onChangeText={setNote}
            placeholder="Mis: tanpa gula"
            placeholderTextColor={Colors.textLight}
          />
        </View>
      ) : null}
    </AppBottomSheet>
  );
}
