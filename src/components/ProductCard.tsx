import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";
import type { Product } from "../types";
import Badge from "./Badge";

const BLURHASH = "L6Pj0^jE.AyE_3t7t7R**0o#DgR4";

export default function ProductCard({
  product,
  onPress,
}: {
  product: Product;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-1 overflow-hidden rounded-2xl bg-white"
      style={{
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
      }}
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
            <Text className="text-3xl">📦</Text>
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
    </Pressable>
  );
}
