import type { RouteProp } from "@react-navigation/native";
import { useRoute } from "@react-navigation/native";
import { useCallback } from "react";
import { View } from "react-native";
import { fetchProductsAdvanced } from "../api/shopify";
import ProductGrid from "../components/ProductGrid";
import { useProductFeed } from "../hooks/useProductFeed";
import type { RootStackParamList } from "../types";

type Rt = RouteProp<RootStackParamList, "Category">;

/** A single category's products (filtered by tag, matching the website's facets). */
export default function CategoryScreen() {
  const { handle, title } = useRoute<Rt>().params;
  const fetcher = useCallback(
    (after?: string | null) =>
      fetchProductsAdvanced({ tags: [handle], includeSoldOut: true, after }),
    [handle]
  );
  const feed = useProductFeed(fetcher);

  return (
    <View className="flex-1 bg-white">
      <ProductGrid
        items={feed.items}
        loading={feed.loading}
        refreshing={feed.refreshing}
        loadingMore={feed.loadingMore}
        error={feed.error}
        onRefresh={feed.refresh}
        onLoadMore={feed.loadMore}
        onRetry={feed.reload}
        emptyTitle={`No ${title} in stock`}
        emptySubtitle="This category is empty right now — try another."
      />
    </View>
  );
}
