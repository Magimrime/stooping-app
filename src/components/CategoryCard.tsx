import { Image } from "expo-image";
import { Text, TouchableOpacity, View } from "react-native";
import { colors } from "../theme/colors";
import type { Collection } from "../types";
import Icon from "./Icon";

const BLURHASH = "L6Pj0^jE.AyE_3t7t7R**0o#DgR4";

/** A category tile with a representative image and label overlay. */
export default function CategoryCard({
  item,
  onPress,
}: {
  item: Collection;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      style={{ flex: 1 }}
      className="overflow-hidden rounded-2xl bg-brand-cream"
    >
      <View className="aspect-[4/3] w-full">
        {item.image ? (
          <Image
            source={{ uri: item.image }}
            placeholder={{ blurhash: BLURHASH }}
            contentFit="cover"
            transition={200}
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <View className="h-full w-full items-center justify-center">
            <Icon name="grid-outline" size={32} color={colors.inkFaint} />
          </View>
        )}
        <View className="absolute inset-0 bg-black/25" />
        <View className="absolute inset-0 items-center justify-center px-2">
          <Text
            className="text-center text-lg font-extrabold text-white"
            style={{ textShadowColor: "rgba(0,0,0,0.4)", textShadowRadius: 6 }}
          >
            {item.title}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
