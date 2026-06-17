import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCallback, useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchCategories } from "../api/shopify";
import AppHeader from "../components/AppHeader";
import CategoryCard from "../components/CategoryCard";
import { ErrorView, Loading } from "../components/States";
import { serif } from "../theme/colors";
import type { Collection, RootStackParamList } from "../types";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function CollectionsScreen() {
  const navigation = useNavigation<Nav>();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCollections(await fetchCategories());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <AppHeader />
      {loading ? (
        <Loading label="Loading collections…" />
      ) : error ? (
        <ErrorView message={error} onRetry={load} />
      ) : (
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
              <Text className="mt-1 text-sm text-[#5C5C5C]">Browse our finds by category.</Text>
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
      )}
    </SafeAreaView>
  );
}
