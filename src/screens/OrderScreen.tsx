import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image } from "expo-image";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EmptyState } from "../components/States";
import { PICKUP_INFO } from "../lib/notifications";
import { useOrder } from "../store/OrderProvider";
import type { OrderItem, RootStackParamList } from "../types";

type Nav = NativeStackNavigationProp<RootStackParamList>;

function QtyButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`h-8 w-8 items-center justify-center rounded-full border ${
        disabled ? "border-[#ECEAE3]" : "border-[#D8D4C8]"
      }`}
    >
      <Text className={`text-lg font-bold ${disabled ? "text-[#CBC8BE]" : "text-[#1A1A1A]"}`}>
        {label}
      </Text>
    </Pressable>
  );
}

function Row({ item }: { item: OrderItem }) {
  const { setQuantity, remove } = useOrder();
  return (
    <View className="flex-row gap-3 border-b border-[#F0EEE7] py-3">
      <View className="h-16 w-16 overflow-hidden rounded-xl bg-brand-cream">
        {item.image ? (
          <Image source={{ uri: item.image }} contentFit="cover" style={{ width: "100%", height: "100%" }} />
        ) : (
          <View className="h-full w-full items-center justify-center">
            <Text className="text-2xl">📦</Text>
          </View>
        )}
      </View>
      <View className="flex-1 justify-between">
        <Text numberOfLines={2} className="text-sm font-semibold text-[#1A1A1A]">
          {item.title}
        </Text>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <QtyButton
              label="−"
              onPress={() => setQuantity(item.variantId, item.quantity - 1)}
            />
            <Text className="w-5 text-center text-base font-bold text-[#1A1A1A]">
              {item.quantity}
            </Text>
            <QtyButton
              label="+"
              onPress={() => setQuantity(item.variantId, item.quantity + 1)}
              disabled={item.quantity >= item.maxQuantity}
            />
          </View>
          <Pressable onPress={() => remove(item.variantId)}>
            <Text className="text-xs font-semibold text-[#9CA3AF]">Remove</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function PickupCard() {
  return (
    <View className="mt-4 rounded-2xl bg-[#FBF9F3] p-4">
      <Text className="text-sm font-bold text-[#1A1A1A]">📍 Pickup details</Text>
      <Text className="mt-1 text-sm text-[#5C5C5C]">
        {PICKUP_INFO.window} · {PICKUP_INFO.location}, {PICKUP_INFO.city}
      </Text>
      <Text className="mt-1 text-xs text-[#9CA3AF]">
        Everything is $0. We'll remind you Friday to confirm and again Sunday for pickup.
      </Text>
    </View>
  );
}

export default function OrderScreen() {
  const navigation = useNavigation<Nav>();
  const { items, count, confirm } = useOrder();
  const [submitting, setSubmitting] = useState(false);

  const onConfirm = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const order = await confirm();
      navigation.navigate("OrderConfirmed", {
        orderNumber: order.orderNumber,
        checkoutUrl: order.checkoutUrl,
      });
    } catch (e) {
      Alert.alert("Couldn't confirm order", e instanceof Error ? e.message : "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!items.length) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-[#FBF9F3]">
        <View className="px-5 pt-2">
          <Text className="text-2xl font-extrabold text-[#1A1A1A]">Your order</Text>
        </View>
        <EmptyState
          emoji="🛍️"
          title="Your order is empty"
          subtitle="Find something you love and add it — it's free."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <View className="px-5 pb-1 pt-2">
        <Text className="text-2xl font-extrabold text-[#1A1A1A]">Your order</Text>
        <Text className="text-sm text-[#5C5C5C]">
          {count} {count === 1 ? "item" : "items"} reserved · $0.00 total
        </Text>
      </View>

      <ScrollView className="px-5" contentContainerStyle={{ paddingBottom: 24 }}>
        {items.map((item) => (
          <Row key={item.variantId} item={item} />
        ))}
        <PickupCard />
      </ScrollView>

      <SafeAreaView edges={["bottom"]} className="bg-white">
        <View className="border-t border-[#ECEAE3] px-5 py-3">
          <Pressable
            onPress={onConfirm}
            disabled={submitting}
            className={`items-center rounded-full py-4 ${submitting ? "bg-brand-green/50" : "bg-brand-green"}`}
          >
            <Text className="text-base font-bold text-white">
              {submitting ? "Reserving…" : "Confirm order · Free"}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}
