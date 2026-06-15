import type { RouteProp } from "@react-navigation/native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import {
  Dimensions,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchProduct } from "../api/shopify";
import { getRetailValue } from "../api/retailValue";
import Badge from "../components/Badge";
import { ErrorView, Loading } from "../components/States";
import { originStory, retailMoney } from "../lib/format";
import { useOrder } from "../store/OrderProvider";
import type { Product, RootStackParamList } from "../types";

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Rt = RouteProp<RootStackParamList, "Product">;
const BLURHASH = "L6Pj0^jE.AyE_3t7t7R**0o#DgR4";
const { width } = Dimensions.get("window");

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 gap-0.5">
      <Text className="text-xs uppercase tracking-wide text-[#9CA3AF]">{label}</Text>
      <Text className="text-base font-bold text-[#1A1A1A]">{value}</Text>
    </View>
  );
}

export default function ProductScreen() {
  const route = useRoute<Rt>();
  const navigation = useNavigation<Nav>();
  const { handle } = route.params;
  const { add, inCart } = useOrder();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retail, setRetail] = useState<number | null | "loading">("loading");

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError(null);
      setRetail("loading");
      try {
        const p = await fetchProduct(handle);
        if (!alive) return;
        if (!p) {
          setError("This item is no longer available.");
          return;
        }
        setProduct(p);
        getRetailValue(handle)
          .then((v) => alive && setRetail(v))
          .catch(() => alive && setRetail(null));
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [handle]);

  if (loading) return <Loading label="Loading item…" />;
  if (error || !product)
    return <ErrorView message={error ?? undefined} onRetry={() => navigation.goBack()} />;

  const added = inCart(product.variantId);
  const gallery = product.images.length ? product.images : [];

  return (
    <View className="flex-1 bg-white">
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        {/* Image gallery */}
        <View className="bg-brand-cream" style={{ width, height: width }}>
          {gallery.length ? (
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
              {gallery.map((uri, i) => (
                <Image
                  key={`${uri}-${i}`}
                  source={{ uri }}
                  placeholder={{ blurhash: BLURHASH }}
                  contentFit="cover"
                  transition={200}
                  style={{ width, height: width }}
                />
              ))}
            </ScrollView>
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-6xl">📦</Text>
            </View>
          )}
          {gallery.length > 1 && (
            <View className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1">
              <Text className="text-xs font-semibold text-white">{gallery.length} photos</Text>
            </View>
          )}
        </View>

        <View className="gap-4 px-5 pt-5">
          {/* Tags */}
          {product.tags.length ? (
            <View className="flex-row flex-wrap gap-2">
              {product.tags.slice(0, 4).map((t) => (
                <Badge key={t} label={t} tone="muted" />
              ))}
            </View>
          ) : null}

          <Text className="text-2xl font-extrabold leading-8 text-[#1A1A1A]">{product.title}</Text>

          {/* Price block */}
          <View className="flex-row items-end gap-3">
            <Text className="text-4xl font-extrabold text-brand-green">$0.00</Text>
            {retail === "loading" ? (
              <Text className="mb-1 text-sm text-[#9CA3AF]">est. value…</Text>
            ) : retail ? (
              <View className="mb-1">
                <Text className="text-sm text-[#9CA3AF] line-through">{retailMoney(retail)}</Text>
                <Text className="text-xs font-semibold text-brand-green">
                  saved from landfill
                </Text>
              </View>
            ) : null}
          </View>

          {/* Specs */}
          <View className="flex-row rounded-2xl bg-[#FBF9F3] p-4">
            <Spec label="Price" value="Free" />
            <Spec label="Condition" value={product.condition ?? "—"} />
            <Spec
              label="In stock"
              value={product.available ? `${product.stockCount}` : "Sold out"}
            />
          </View>

          {/* Origin story */}
          <View className="rounded-2xl border border-brand-yellow/40 bg-brand-yellow/10 p-4">
            <Text className="text-sm italic leading-5 text-[#7a5d00]">
              “{originStory(product.id, product.tags, product.condition)}”
            </Text>
          </View>

          {/* Description */}
          {product.description ? (
            <View className="gap-1">
              <Text className="text-base font-bold text-[#1A1A1A]">About this find</Text>
              <Text className="text-[15px] leading-6 text-[#444]">{product.description}</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Sticky Add-to-order bar */}
      <SafeAreaView edges={["bottom"]} className="absolute bottom-0 left-0 right-0 bg-white">
        <View className="border-t border-[#ECEAE3] px-5 py-3">
          <Pressable
            disabled={!product.available || added}
            onPress={() => {
              add(product);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            }}
            className={`items-center rounded-full py-4 ${
              !product.available
                ? "bg-black/10"
                : added
                ? "bg-brand-green/20"
                : "bg-brand-green"
            }`}
          >
            <Text
              className={`text-base font-bold ${
                !product.available
                  ? "text-[#9CA3AF]"
                  : added
                  ? "text-brand-green"
                  : "text-white"
              }`}
            >
              {!product.available
                ? "Out of stock"
                : added
                ? "Added to your order ✓"
                : "Add to order · Free"}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}
