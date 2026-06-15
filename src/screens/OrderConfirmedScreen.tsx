import type { RouteProp } from "@react-navigation/native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Linking from "expo-linking";
import { useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PICKUP_INFO, notificationsSupported, sendDemoReminder } from "../lib/notifications";
import type { RootStackParamList } from "../types";

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Rt = RouteProp<RootStackParamList, "OrderConfirmed">;

export default function OrderConfirmedScreen() {
  const route = useRoute<Rt>();
  const navigation = useNavigation<Nav>();
  const { orderNumber, checkoutUrl } = route.params;
  const [demoSent, setDemoSent] = useState(false);

  const openCheckout = () => {
    Linking.openURL(checkoutUrl).catch(() =>
      Alert.alert("Couldn't open", "Try again from the Shopify store.")
    );
  };

  const fireDemo = async () => {
    if (!notificationsSupported) {
      Alert.alert(
        "Use a development build",
        "Expo Go on Android can't show notifications. Reminders work in a dev build (npx expo run:android) and on iOS."
      );
      return;
    }
    const ok = await sendDemoReminder();
    if (ok) {
      setDemoSent(true);
      Alert.alert("Reminder scheduled", "A sample pickup reminder will arrive in a few seconds.");
    } else {
      Alert.alert("Notifications off", "Enable notifications to receive pickup reminders.");
    }
  };

  const goHome = () => navigation.navigate("Tabs");

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 items-center justify-center px-8">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-brand-green/10">
          <Text className="text-5xl">✅</Text>
        </View>
        <Text className="mt-6 text-2xl font-extrabold text-[#1A1A1A]">Order reserved!</Text>
        <Text className="mt-1 text-base text-[#5C5C5C]">Order {orderNumber}</Text>

        <View className="mt-6 w-full rounded-2xl bg-[#FBF9F3] p-5">
          <Text className="text-sm font-bold text-[#1A1A1A]">📍 Pickup</Text>
          <Text className="mt-1 text-sm text-[#5C5C5C]">
            {PICKUP_INFO.window} · {PICKUP_INFO.location}, {PICKUP_INFO.city}
          </Text>
          <View className="mt-3 h-px bg-[#ECEAE3]" />
          <Text className="mt-3 text-sm font-bold text-[#1A1A1A]">
            🔔 {notificationsSupported ? "Reminders set" : "Reminders"}
          </Text>
          <Text className="mt-1 text-sm text-[#5C5C5C]">
            {notificationsSupported
              ? "We'll nudge you Friday to confirm and again Sunday before pickup."
              : "Friday + Sunday pickup reminders activate in a development build (or on iOS)."}
          </Text>
        </View>
      </View>

      <View className="gap-3 px-6 pb-8">
        <Pressable onPress={openCheckout} className="items-center rounded-full bg-brand-green py-4">
          <Text className="text-base font-bold text-white">View on Shopify</Text>
        </Pressable>
        <Pressable
          onPress={fireDemo}
          className="items-center rounded-full border-2 border-brand-green py-4"
        >
          <Text className="text-base font-bold text-brand-green">
            {demoSent ? "Reminder on its way ✓" : "Preview a pickup reminder"}
          </Text>
        </Pressable>
        <Pressable onPress={goHome} className="items-center py-2">
          <Text className="text-base font-semibold text-[#5C5C5C]">Keep stooping →</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
