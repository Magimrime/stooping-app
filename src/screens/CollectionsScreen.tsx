import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image } from "expo-image";
import { useCallback, useEffect, useState } from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchCollections } from "../api/shopify";
import Icon from "../components/Icon";
import { ErrorView, Loading } from "../components/States";
import { colors, serif } from "../theme/colors";
import type { Collection, RootStackParamList } from "../types";

type Nav = NativeStackNavigationProp<RootStackParamList>;
const BLURHASH = "L6Pj0^jE.AyE_3t7t7R**0o#DgR4";

function CategoryCard({ item, onPress }: { item: Collection; onPress: () => void }) {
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

export default function CollectionsScreen() {
  const navigation = useNavigation<Nav>();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCollections(await fetchCollections());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loading label="Loading collections…" />;
  if (error) return <ErrorView message={error} onRetry={load} />;

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <FlatList
        data={collections}
        keyExtractor={(c) => c.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View className="pb-3">
            <Text className="text-3xl text-[#1A1A1A]" style={{ fontFamily: serif }}>
              Collections
            </Text>
            <Text className="mt-1 text-sm text-[#5C5C5C]">
              Browse our finds by category.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <CategoryCard
            item={item}
            onPress={() =>
              navigation.navigate("Category", { handle: item.handle, title: item.title })
            }
          />
        )}
      />
    </SafeAreaView>
  );
}
