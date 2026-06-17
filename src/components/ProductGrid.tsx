import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ActivityIndicator, FlatList, RefreshControl, View } from "react-native";
import type { ReactElement } from "react";
import type { Product, RootStackParamList } from "../types";
import { colors } from "../theme/colors";
import ProductCard from "./ProductCard";
import { EmptyState, ErrorView, Loading } from "./States";

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface Props {
  items: Product[];
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  error: string | null;
  onRefresh: () => void;
  onLoadMore: () => void;
  onRetry: () => void;
  header?: ReactElement;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export default function ProductGrid({
  items,
  loading,
  refreshing,
  loadingMore,
  error,
  onRefresh,
  onLoadMore,
  onRetry,
  header,
  emptyTitle = "Nothing here yet",
  emptySubtitle = "New finds drop every week — check back soon.",
}: Props) {
  const navigation = useNavigation<Nav>();

  // Keep the header (hero/search/filters) mounted during reloads — only the
  // body below swaps between spinner / error / empty / results.
  const renderEmpty = () => {
    if (loading) return <Loading label="Loading the latest finds…" />;
    if (error) return <ErrorView message={error} onRetry={onRetry} />;
    return <EmptyState mascot title={emptyTitle} subtitle={emptySubtitle} />;
  };

  return (
    <FlatList
      data={items}
      keyExtractor={(p) => p.id}
      numColumns={2}
      columnWrapperStyle={{ gap: 12 }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}
      ListHeaderComponent={header}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <ProductCard
          product={item}
          onPress={() =>
            navigation.navigate("Product", { handle: item.handle, title: item.title })
          }
        />
      )}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.green}
        />
      }
      onEndReachedThreshold={0.5}
      onEndReached={items.length ? onLoadMore : undefined}
      ListEmptyComponent={renderEmpty()}
      ListFooterComponent={
        loadingMore && items.length ? (
          <View className="py-6">
            <ActivityIndicator color={colors.green} />
          </View>
        ) : null
      }
    />
  );
}
