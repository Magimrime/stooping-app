import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchStrollPool, pickRandom } from "../api/shopify";
import AppHeader from "../components/AppHeader";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Icon from "../components/Icon";
import { ErrorView, Loading } from "../components/States";
import { colors, serif } from "../theme/colors";
import { originStory } from "../lib/format";
import { useOrder } from "../store/OrderProvider";
import type { Product, RootStackParamList } from "../types";

type Nav = NativeStackNavigationProp<RootStackParamList>;
const BLURHASH = "L6Pj0^jE.AyE_3t7t7R**0o#DgR4";

export default function StrollScreen() {
  const navigation = useNavigation<Nav>();
  const { add, inCart } = useOrder();
  const [pool, setPool] = useState<Product[]>([]);
  const [current, setCurrent] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchStrollPool();
      setPool(items);
      setCurrent(pickRandom(items) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const next = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setCurrent((prev) => pickRandom(pool, prev ?? undefined) ?? prev);
  }, [pool]);

  if (loading) return <Loading label="Finding something for you…" />;
  if (error) return <ErrorView message={error} onRetry={load} />;
  if (!current)
    return (
      <SafeAreaView edges={["top"]} className="flex-1 items-center justify-center bg-[#FBF9F3] p-8">
        <Text className="text-center text-base text-[#5C5C5C]">
          Nothing in stock to stroll right now. Check back Sunday!
        </Text>
      </SafeAreaView>
    );

  const added = inCart(current.variantId);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-[#FBF9F3]">
      <AppHeader />
      <View className="px-5 pb-1 pt-3">
        <Text className="text-3xl text-[#1A1A1A]" style={{ fontFamily: serif }}>Stroll</Text>
        <Text className="text-sm text-[#5C5C5C]">One curb find at a time.</Text>
      </View>

      <View className="flex-1 justify-center px-5">
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() =>
            navigation.navigate("Product", { handle: current.handle, title: current.title })
          }
          className="overflow-hidden rounded-3xl bg-white"
          style={{
            shadowColor: "#000",
            shadowOpacity: 0.1,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 6 },
            elevation: 4,
          }}
        >
          <View className="aspect-square w-full bg-brand-cream">
            {current.image ? (
              <Image
                source={{ uri: current.image }}
                placeholder={{ blurhash: BLURHASH }}
                contentFit="cover"
                transition={250}
                style={{ width: "100%", height: "100%" }}
              />
            ) : (
              <View className="h-full w-full items-center justify-center">
                <Icon name="cube-outline" size={52} color={colors.inkFaint} />
              </View>
            )}
          </View>
          <View className="gap-2 p-5">
            <View className="flex-row items-center gap-2">
              <Badge label="FREE" tone="green" />
              {current.condition ? <Badge label={current.condition} tone="yellow" /> : null}
            </View>
            <Text className="text-lg font-bold leading-6 text-[#1A1A1A]">{current.title}</Text>
            <Text className="text-sm italic leading-5 text-[#5C5C5C]">
              “{originStory(current.id, current.tags, current.condition)}”
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <View className="flex-row gap-3 px-5 pb-4">
        <Button
          label={added ? "In your order" : "Add to order"}
          icon={added ? "checkmark" : "add"}
          variant={added ? "secondary" : "primary"}
          disabled={added}
          fullWidth={false}
          className="flex-1"
          onPress={() => {
            add(current);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          }}
        />
        <Button
          label="Next find"
          icon="shuffle"
          variant="secondary"
          fullWidth={false}
          className="flex-1"
          onPress={next}
        />
      </View>
    </SafeAreaView>
  );
}
