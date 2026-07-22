import { Image, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatCurrency } from "@kasirmu/format";
import type { CatalogProduct } from "@/src/features/catalog/hooks";
import { Colors, Shadow } from "@/src/shared/theme";

interface ProductCardProps {
  product: CatalogProduct;
  qty: number;
  /** Computed by the grid so columns adapt to orientation. */
  width: number;
  onPress: (product: CatalogProduct) => void;
}

export default function ProductCard({ product, qty, width, onPress }: ProductCardProps) {
  const out = product.stokSaat === 0;
  const low = product.stokSaat > 0 && product.stokSaat <= product.stokMinimum;
  const hasOptions =
    product.variants.length > 1 || product.uomConversions.length > 0 || product.hasWholesale;

  return (
    <Pressable
      style={[Shadow.md, { width }]}
      className="rounded-lg bg-white p-3 active:opacity-80"
      onPress={() => onPress(product)}
    >
      {qty > 0 && (
        <View className="absolute right-2 top-2 z-10 h-[22px] min-w-[22px] items-center justify-center rounded-full bg-secondary px-1">
          <Text className="text-[11px] font-extrabold text-white">{qty}</Text>
        </View>
      )}
      {out && (
        <View className="absolute left-2 top-2 z-10 rounded-sm bg-danger px-1.5 py-0.5">
          <Text className="text-[9px] font-extrabold text-white">HABIS</Text>
        </View>
      )}
      {low && (
        <View className="absolute left-2 top-2 z-10 rounded-sm bg-warning px-1.5 py-0.5">
          <Text className="text-[9px] font-extrabold text-white">MENIPIS</Text>
        </View>
      )}
      <View className="mb-2 h-14 w-14 items-center justify-center self-center overflow-hidden rounded-md bg-primary-100">
        {product.image ? (
          <Image source={{ uri: product.image }} resizeMode="cover" className="h-full w-full" />
        ) : (
          <Ionicons name="cube-outline" size={28} color={Colors.primary} />
        )}
      </View>
      <Text
        className="mb-0.5 text-xs font-semibold leading-[18px] text-foreground"
        numberOfLines={2}
      >
        {product.name}
      </Text>
      <Text className="mb-1 text-[10px] text-neutral-500">Stok: {product.stokSaat}</Text>
      {hasOptions && (
        <View className="mb-1.5 flex-row flex-wrap gap-1">
          {product.variants.length > 1 && (
            <View className="rounded-sm bg-primary-100 px-1.5 py-px">
              <Text className="text-[8px] font-bold text-primary">Varian</Text>
            </View>
          )}
          {product.uomConversions.length > 0 && (
            <View className="rounded-sm bg-primary-100 px-1.5 py-px">
              <Text className="text-[8px] font-bold text-primary">UOM</Text>
            </View>
          )}
          {product.hasWholesale && (
            <View className="rounded-sm bg-secondary-soft px-1.5 py-px">
              <Text className="text-[8px] font-bold text-secondary">Grosir</Text>
            </View>
          )}
        </View>
      )}
      <View className="flex-row items-center justify-between">
        <Text className="flex-1 text-xs font-extrabold text-primary">
          {product.variants.length > 1 ? "Mulai " : ""}
          {formatCurrency(product.displayPrice)}
        </Text>
        <View className="h-7 w-7 items-center justify-center rounded-full bg-secondary">
          <Ionicons name="add" size={16} color={Colors.white} />
        </View>
      </View>
    </Pressable>
  );
}
