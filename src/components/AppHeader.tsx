import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image } from "expo-image";
import { Text, TouchableOpacity, View } from "react-native";
import { colors, serif } from "../theme/colors";
import { useOrder } from "../store/OrderProvider";
import type { RootStackParamList } from "../types";
import Icon from "./Icon";
import { IconButton } from "./Button";

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** Top bar matching the website: logo/wordmark + account & cart actions. */
export default function AppHeader() {
  const navigation = useNavigation<Nav>();
  const { count } = useOrder();

  return (
    <View className="flex-row items-center justify-between border-b border-[#F0EEE7] bg-white px-4 py-2.5">
      <TouchableOpacity
        onPress={() => navigation.navigate("Tabs", { screen: "Home" })}
        activeOpacity={0.6}
        accessibilityRole="button"
        accessibilityLabel="Home"
        className="flex-row items-center gap-2"
      >
        <Image
          source={require("../../assets/stooping-logo.png")}
          contentFit="contain"
          style={{ width: 36, height: 36 }}
        />
        <Text className="text-lg text-[#1A1A1A]" style={{ fontFamily: serif }}>
          Stooping Club
        </Text>
      </TouchableOpacity>

      <View className="flex-row items-center gap-1">
        <IconButton
          name="search-outline"
          size={24}
          color={colors.ink}
          accessibilityLabel="Search products"
          className="p-1.5"
          onPress={() => navigation.navigate("Tabs", { screen: "Grid" })}
        />
        <IconButton
          name="person-circle-outline"
          size={26}
          color={colors.ink}
          accessibilityLabel="Account"
          className="p-1.5"
          onPress={() => navigation.navigate("Account")}
        />
        <TouchableOpacity
          onPress={() => navigation.navigate("Order")}
          activeOpacity={0.6}
          accessibilityRole="button"
          accessibilityLabel="Cart"
          className="p-1.5"
        >
          <Icon name="cart-outline" size={24} color={colors.ink} />
          {count > 0 ? (
            <View
              className="absolute -right-0.5 -top-0.5 min-w-[18px] items-center justify-center rounded-full bg-brand-green px-1"
              style={{ height: 18 }}
            >
              <Text className="text-[10px] font-bold text-white">{count}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>
    </View>
  );
}
