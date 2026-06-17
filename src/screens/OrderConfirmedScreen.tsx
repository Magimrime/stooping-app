import type { RouteProp } from "@react-navigation/native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Linking from "expo-linking";
import { useState } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "../components/Button";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";
import { PICKUP_INFO, notificationsSupported, sendDemoReminder } from "../lib/notifications";
import { colors } from "../theme/colors";
import type { RootStackParamList } from "../types";

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Rt = RouteProp<RootStackParamList, "OrderConfirmed">;

export default function OrderConfirmedScreen() {
  const route = useRoute<Rt>();
  const navigation = useNavigation<Nav>();
  const { orderNumber, checkoutUrl } = route.params;
  const toast = useToast();
  const [demoSent, setDemoSent] = useState(false);

  const openCheckout = () => {
    Linking.openURL(checkoutUrl).catch(() =>
      toast.show({ title: "Couldn't open Shopify", message: "Try again in a moment.", variant: "error" })
    );
  };

  const fireDemo = async () => {
    if (!notificationsSupported) {
      toast.show({
        title: "Use a development build",
        message: "Expo Go on Android can't show notifications. Reminders work in a dev build and on iOS.",
        variant: "info",
      });
      return;
    }
    const ok = await sendDemoReminder();
    if (ok) {
      setDemoSent(true);
      toast.show({
        title: "Reminder scheduled",
        message: "A sample pickup reminder will arrive in a few seconds.",
        variant: "success",
      });
    } else {
      toast.show({
        title: "Notifications off",
        message: "Enable notifications to receive pickup reminders.",
        variant: "info",
      });
    }
  };

  const goHome = () => navigation.navigate("Tabs", { screen: "Home" });

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 items-center justify-center px-8">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-brand-green/10">
          <Icon name="checkmark-circle" size={56} color={colors.green} />
        </View>
        <Text className="mt-6 text-2xl font-extrabold text-[#1A1A1A]">Order reserved!</Text>
        <Text className="mt-1 text-base text-[#5C5C5C]">Order {orderNumber}</Text>

        <View className="mt-6 w-full rounded-2xl bg-[#FBF9F3] p-5">
          <View className="flex-row items-center gap-1.5">
            <Icon name="location" size={16} color={colors.green} />
            <Text className="text-sm font-bold text-[#1A1A1A]">Pickup</Text>
          </View>
          <Text className="mt-1 text-sm text-[#5C5C5C]">
            {PICKUP_INFO.window} · {PICKUP_INFO.location}, {PICKUP_INFO.city}
          </Text>
          <View className="mt-3 h-px bg-[#ECEAE3]" />
          <View className="mt-3 flex-row items-center gap-1.5">
            <Icon name="notifications-outline" size={16} color={colors.green} />
            <Text className="text-sm font-bold text-[#1A1A1A]">
              {notificationsSupported ? "Reminders set" : "Reminders"}
            </Text>
          </View>
          <Text className="mt-1 text-sm text-[#5C5C5C]">
            {notificationsSupported
              ? "We'll nudge you Friday to confirm and again Sunday before pickup."
              : "Friday + Sunday pickup reminders activate in a development build (or on iOS)."}
          </Text>
        </View>
      </View>

      <View className="gap-2 px-6 pb-8">
        <Text className="mb-1 text-center text-xs text-[#9CA3AF]">
          Finish the free checkout on Shopify to send your reservation to the store.
        </Text>
        <Button label="Complete free checkout" icon="open-outline" onPress={openCheckout} />
        <Button
          label={demoSent ? "Reminder on its way" : "Preview a pickup reminder"}
          icon={demoSent ? "checkmark" : "notifications-outline"}
          variant="secondary"
          onPress={fireDemo}
        />
        <Button label="Keep stooping" icon="arrow-forward" variant="ghost" onPress={goHome} />
      </View>
    </SafeAreaView>
  );
}
