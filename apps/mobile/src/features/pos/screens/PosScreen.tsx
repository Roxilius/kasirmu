import { useEffect, useState } from "react";
import { Colors } from "@/src/shared/theme";
import {
  View,
  Text,
  Pressable,
  FlatList,
  TextInput,
  ScrollView,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { gradients } from "@kasirmu/theme";
import { formatCurrency } from "@kasirmu/format";
import type { IconName } from "@/src/shared/types/icon";
import type { PosTransaction } from "@/src/shared/types/transaction";
import { useProducts, useCategories, type CatalogProduct } from "@/src/features/catalog/hooks";
import { useAuthStore } from "@/src/features/auth/store";
import { useOutletStore } from "@/src/features/outlet/store";
import { useShiftStore } from "@/src/features/shift/store";
import { useMembers } from "@/src/features/members/hooks";
import { usePosStore } from "../store";
import ProductCard from "../components/ProductCard";
import ProductDetailModal from "../components/ProductDetailModal";
import ScanModal from "../components/ScanModal";
import CartSheet from "../components/CartSheet";
import PaymentModal from "../components/PaymentModal";
import MemberPickerModal from "../components/MemberPickerModal";
import ReceiptModal from "../components/ReceiptModal";
import SyncBadge from "@/src/features/sync/components/SyncBadge";

const TARGET_CARD_WIDTH = 180;

export function PosScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: winWidth } = useWindowDimensions();
  const products = useProducts();
  const categories = useCategories();
  const pos = usePosStore();
  const { cart, addToCart, holdCurrentOrder, heldOrders } = pos;
  const totals = pos.totals();
  const members = useMembers();
  const user = useAuthStore((s) => s.user);
  const activeOutlet = useOutletStore((s) => s.activeOutlet);
  const activeShift = useShiftStore((s) => s.active);
  const selectedMember = pos.selectedMember ?? members.find((m) => m.name === "Umum") ?? null;

  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState<string>("all");
  const [detailProduct, setDetailProduct] = useState<CatalogProduct | null>(null);
  const [cartVisible, setCartVisible] = useState(false);
  const [payModal, setPayModal] = useState(false);
  const [memberModal, setMemberModal] = useState(false);
  const [scanModal, setScanModal] = useState(false);
  const [receipt, setReceipt] = useState<PosTransaction | null>(null);

  const gridPadding = 32;
  const numColumns = Math.max(2, Math.floor((winWidth - gridPadding) / TARGET_CARD_WIDTH));
  const cardWidth = (winWidth - gridPadding - 8 * (numColumns - 1)) / numColumns;

  // "item" = jumlah produk (baris) di keranjang, bukan total qty.
  const totalItems = cart.length;
  const getCartQty = (id: string) =>
    cart.filter((i) => i.productId === id).reduce((s, i) => s + i.qty, 0);

  const filtered = products.filter((p) => {
    const matchCat = activeCat === "all" || p.categoryId === activeCat;
    const q = search.toLowerCase();
    const matchSearch =
      p.name.toLowerCase().includes(q) ||
      p.variants.some(
        (v) => v.sku.toLowerCase().includes(q) || v.barcodes.some((b) => b.code.includes(search)),
      );
    return matchCat && matchSearch;
  });

  // Semua penambahan (klik katalog, scan manual/kamera) lewat ProductDetailModal — tak ada addToCart langsung.
  const openProduct = (product: CatalogProduct) => setDetailProduct(product);

  // Produk hasil scan kamera (route /scan) → buka ProductDetailModal saat kembali ke kasir.
  useEffect(() => {
    if (pos.pendingScan) {
      setDetailProduct(pos.pendingScan);
      pos.setPendingScan(null);
    }
  }, [pos.pendingScan, pos]);

  // "Bayar" dari layar Tersimpan → order sudah di-resume ke cart, langsung buka PaymentModal.
  useEffect(() => {
    if (pos.pendingCheckout) {
      setPayModal(true);
      pos.setPendingCheckout(false);
    }
  }, [pos.pendingCheckout, pos]);

  return (
    <View className="flex-1 bg-background">
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={gradients.mint}
        style={{
          paddingTop: insets.top + 8,
          paddingBottom: 14,
          paddingLeft: insets.left + 16,
          paddingRight: insets.right + 16,
        }}
      >
        <View className="mb-2 flex-row items-center gap-2">
          <View className="flex-1">
            <Text
              className="text-xl font-extrabold text-white"
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
            >
              Kasir
            </Text>
            <View className="mt-1 flex-row items-center gap-1">
              <Ionicons name="storefront-outline" size={12} color="rgba(255,255,255,0.85)" />
              <Text
                className="flex-shrink text-[11px] font-semibold text-white/85"
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
              >
                {activeOutlet?.name?.replace("Wijaya Mart — ", "") || "Outlet"}
              </Text>
              <Text className="mx-0.5 text-[11px] text-white/50">·</Text>
              <Text
                className="text-[11px] font-semibold text-white/85"
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
              >
                Shift {activeShift?.code || "-"}
              </Text>
            </View>
          </View>
          <SyncBadge onPress={() => router.push("/sync")} />
          <Pressable
            className="max-w-[130px] flex-row items-center gap-1 rounded-full bg-white/20 px-2.5 py-1.5"
            onPress={() => setMemberModal(true)}
          >
            <Ionicons name="person-circle-outline" size={18} color={Colors.white} />
            <Text
              className="flex-1 text-xs font-semibold text-white"
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
            >
              {selectedMember?.name}
            </Text>
            <Ionicons name="chevron-down" size={14} color="rgba(255,255,255,0.7)" />
          </Pressable>
        </View>

        <View className="flex-row gap-2">
          <View className="h-11 flex-1 flex-row items-center gap-2 rounded-md bg-white px-3">
            <Ionicons name="search-outline" size={18} color={Colors.textLight} />
            <TextInput
              className="flex-1 text-xs text-foreground"
              placeholder="Cari produk / barcode..."
              placeholderTextColor={Colors.textLight}
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch("")}>
                <Ionicons name="close-circle" size={18} color={Colors.textLight} />
              </Pressable>
            )}
          </View>
          <Pressable
            className="h-11 w-11 items-center justify-center rounded-md bg-secondary"
            onPress={() => setScanModal(true)}
          >
            <Ionicons name="scan" size={20} color={Colors.white} />
          </Pressable>
        </View>
      </LinearGradient>

      <View className="flex-row border-b border-neutral-100 bg-white py-2">
        <QuickItem
          icon="clipboard-outline"
          color={Colors.warning}
          label="Tersimpan"
          badge={heldOrders.length}
          onPress={() => router.navigate("/hold")}
        />
        <View className="my-1 w-px bg-neutral-100" />
        <QuickItem
          icon="people-outline"
          color={Colors.info}
          label="Member"
          onPress={() => router.push("/members")}
        />
        <View className="my-1 w-px bg-neutral-100" />
        <QuickItem
          icon="stop-circle-outline"
          color={Colors.error}
          label="Tutup"
          onPress={() => router.push("/close-shift")}
        />
      </View>

      <View className="border-b border-border bg-white">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-4 py-2.5 gap-2"
        >
          <Pressable
            className={`rounded-full border-[1.5px] px-3.5 py-1.5 ${activeCat === "all" ? "border-primary bg-primary" : "border-border bg-white"}`}
            onPress={() => setActiveCat("all")}
          >
            <Text
              className={`text-xs font-semibold ${activeCat === "all" ? "text-white" : "text-neutral-500"}`}
            >
              Semua
            </Text>
          </Pressable>
          {categories.map((cat) => {
            const on = activeCat === cat.id;
            return (
              <Pressable
                key={cat.id}
                className={`flex-row items-center rounded-full border-[1.5px] px-3.5 py-1.5 ${on ? "border-primary bg-primary" : "border-border bg-white"}`}
                onPress={() => setActiveCat(cat.id)}
              >
                <Text className={`text-xs font-semibold ${on ? "text-white" : "text-neutral-500"}`}>
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        key={numColumns}
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        columnWrapperStyle={{ gap: 8, paddingHorizontal: 16 }}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 130 + insets.bottom, gap: 8 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            qty={getCartQty(item.id)}
            width={cardWidth}
            onPress={openProduct}
          />
        )}
        ListEmptyComponent={
          <View className="items-center p-8">
            <Ionicons name="cube-outline" size={52} color={Colors.border} />
            <Text className="mt-3 text-base font-bold text-neutral-500">Tidak ada produk</Text>
          </View>
        }
      />

      {totalItems > 0 && (
        <Pressable
          className="absolute left-4 right-4 overflow-hidden rounded-lg"
          style={{ bottom: 16 + insets.bottom }}
          onPress={() => setCartVisible(true)}
        >
          <LinearGradient
            colors={[Colors.secondary, Colors.secondaryLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 14,
              paddingHorizontal: 16,
              gap: 8,
            }}
          >
            <View className="flex-1 flex-row items-center gap-2">
              <View className="h-[26px] min-w-[26px] items-center justify-center rounded-full bg-white/25 px-1.5">
                <Text className="text-xs font-extrabold text-white">{totalItems}</Text>
              </View>
              <Text className="text-base font-bold text-white">Lihat Keranjang</Text>
            </View>
            <Text className="mr-1 text-base font-extrabold text-white">
              {formatCurrency(totals.total)}
            </Text>
            <Ionicons name="chevron-up" size={20} color={Colors.white} />
          </LinearGradient>
        </Pressable>
      )}

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAdd={(p, opts) => {
          addToCart(p, opts);
          setDetailProduct(null);
        }}
        canViewCost={!!user?.permissions.canViewCostPrice}
      />
      <ScanModal visible={scanModal} onClose={() => setScanModal(false)} onProduct={openProduct} />
      <MemberPickerModal visible={memberModal} onClose={() => setMemberModal(false)} />
      <CartSheet
        visible={cartVisible}
        onClose={() => setCartVisible(false)}
        onPay={() => {
          setCartVisible(false);
          setPayModal(true);
        }}
        onHold={(note) => {
          holdCurrentOrder(note);
          setCartVisible(false);
        }}
      />
      <PaymentModal
        visible={payModal}
        onClose={() => setPayModal(false)}
        onSuccess={(tx) => {
          setPayModal(false);
          setReceipt(tx);
        }}
      />
      <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
    </View>
  );
}

function QuickItem({
  icon,
  color,
  label,
  badge,
  onPress,
}: {
  icon: IconName;
  color: string;
  label: string;
  badge?: number;
  onPress: () => void;
}) {
  return (
    <Pressable className="flex-1 items-center gap-0.5" onPress={onPress}>
      <View className="relative">
        <Ionicons name={icon} size={18} color={color} />
        {(badge ?? 0) > 0 && (
          <View className="absolute -right-1.5 -top-1 h-4 min-w-4 items-center justify-center rounded-lg bg-danger px-1">
            <Text className="text-[9px] font-extrabold text-white">{badge}</Text>
          </View>
        )}
      </View>
      <Text className="text-[10px] font-semibold text-neutral-500">{label}</Text>
    </Pressable>
  );
}
