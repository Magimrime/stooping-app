import { Image } from "expo-image";
import { Text, TouchableOpacity, View } from "react-native";
import { colors } from "../theme/colors";
import type { Product } from "../types";
import Badge from "./Badge";
import Icon from "./Icon";

const BLURHASH = "L6Pj0^jE.AyE_3t7t7R**0o#DgR4";

export default function ProductCard({
  product,
  onPress,
}: {
  product: Product;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      style={{
        flex: 1,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
      }}
      className="overflow-hidden rounded-2xl bg-white"
    >
      <View className="aspect-square w-full bg-brand-cream">
        {product.image ? (
          <Image
            source={{ uri: product.image }}
            placeholder={{ blurhash: BLURHASH }}
            contentFit="cover"
            transition={200}
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <View className="h-full w-full items-center justify-center">
            <Icon name="cube-outline" size={36} color={colors.inkFaint} />
          </View>
        )}
        {!product.available && (
          <View className="absolute left-2 top-2">
            <Badge label="Out of stock" tone="danger" />
          </View>
        )}
      </View>

      <View className="gap-1 p-3">
        <Text numberOfLines={2} className="text-sm font-semibold leading-5 text-[#1A1A1A]">
          {product.title}
        </Text>
        <View className="mt-0.5 flex-row items-center justify-between">
          <Text className="text-base font-extrabold text-brand-green">FREE</Text>
          {product.condition ? (
            <Text className="text-xs text-[#9CA3AF]">{product.condition}</Text>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}
