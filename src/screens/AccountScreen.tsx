import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Linking from "expo-linking";
import { ScrollView, Text, View } from "react-native";
import Button from "../components/Button";
import Icon, { type IconName } from "../components/Icon";
import { useToast } from "../components/Toast";
import { PICKUP_INFO } from "../lib/notifications";
import { useOrder } from "../store/OrderProvider";
import { colors } from "../theme/colors";
import type { RootStackParamList } from "../types";

type Nav = NativeStackNavigationProp<RootStackParamList>;
const ACCOUNT_URL = "https://berkeleystooping.org/account";

function LinkRow({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Button
      label={label}
      icon={icon}
      variant="ghost"
      size="md"
      fullWidth
      className="justify-between"
      onPress={onPress}
    />
  );
}

export default function AccountScreen() {
  const navigation = useNavigation<Nav>();
  const toast = useToast();
  const { lastOrder } = useOrder();

  const openShopify = () =>
    Linking.openURL(ACCOUNT_URL).catch(() =>
      toast.show({ title: "Couldn't open", message: "Try again in a moment.", variant: "error" })
    );

  return (
    <ScrollView className="flex-1 bg-white" contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <View className="items-center pb-2 pt-2">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-green/10">
          <Icon name="person-circle-outline" size={40} color={colors.green} />
        </View>
        <Text className="mt-2 text-base text-[#5C5C5C]">Welcome, stooper!</Text>
      </View>

      <View className="mt-4 gap-3">
        <Button label="Sign in with Shop" icon="log-in-outline" onPress={openShopify} />
        <Button label="Other sign in options" variant="secondary" onPress={openShopify} />
      </View>

      {/* Your latest order */}
      <Text className="mb-2 mt-7 text-xs font-bold uppercase tracking-wide text-[#9CA3AF]">
        Your orders
      </Text>
      {lastOrder ? (
        <View className="rounded-2xl border border-[#F0EEE7] bg-[#FBF9F3] p-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-bold text-[#1A1A1A]">Order {lastOrder.orderNumber}</Text>
            <View className="rounded-full bg-brand-green/10 px-2.5 py-1">
              <Text className="text-xs font-semibold text-brand-green">Reserved</Text>
            </View>
          </View>
          <Text className="mt-1 text-sm text-[#5C5C5C]">
            {lastOrder.items.length} {lastOrder.items.length === 1 ? "item" : "items"} ·{" "}
            {PICKUP_INFO.window}
          </Text>
          <View className="mt-3">
            <Button
              label="View on Shopify"
              icon="open-outline"
              variant="secondary"
              size="md"
              onPress={() =>
                Linking.openURL(lastOrder.checkoutUrl).catch(() =>
                  toast.show({ title: "Couldn't open", message: "Try again in a moment.", variant: "error" })
                )
              }
            />
          </View>
        </View>
      ) : (
        <View className="rounded-2xl border border-[#F0EEE7] bg-white p-4">
          <Text className="text-sm text-[#5C5C5C]">
            No orders yet. Items you reserve will show up here.
          </Text>
        </View>
      )}

      {/* Menu */}
      <Text className="mb-1 mt-7 text-xs font-bold uppercase tracking-wide text-[#9CA3AF]">
        More
      </Text>
      <View className="rounded-2xl border border-[#F0EEE7] bg-white">
        <LinkRow icon="cart-outline" label="Your cart" onPress={() => navigation.navigate("Order")} />
        <View className="h-px bg-[#F0EEE7]" />
        <LinkRow icon="leaf-outline" label="About Stooping Club" onPress={() => navigation.navigate("About")} />
        <View className="h-px bg-[#F0EEE7]" />
        <LinkRow icon="heart-outline" label="Donate items" onPress={() => navigation.navigate("Donate")} />
      </View>

      <View className="mt-6 rounded-2xl bg-[#FBF9F3] p-4">
        <View className="flex-row items-center gap-1.5">
          <Icon name="location" size={16} color={colors.green} />
          <Text className="text-sm font-bold text-[#1A1A1A]">Pickup</Text>
        </View>
        <Text className="mt-1 text-sm text-[#5C5C5C]">
          {PICKUP_INFO.window} · {PICKUP_INFO.location}, {PICKUP_INFO.city}
        </Text>
      </View>
    </ScrollView>
  );
}
