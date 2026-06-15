import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text, View } from "react-native";
import { colors } from "../theme/colors";
import Icon, { type IconName } from "../components/Icon";
import { useOrder } from "../store/OrderProvider";
import CollectionsScreen from "../screens/CollectionsScreen";
import GridScreen from "../screens/GridScreen";
import OrderScreen from "../screens/OrderScreen";
import StrollScreen from "../screens/StrollScreen";
import type { MainTabParamList } from "../types";

const Tab = createBottomTabNavigator<MainTabParamList>();

function tabIcon(base: IconName, filled: IconName) {
  return ({ focused, color }: { focused: boolean; color: string }) => (
    <Icon name={focused ? filled : base} size={24} color={color} />
  );
}

function OrderIcon({ focused, color }: { focused: boolean; color: string }) {
  const { count } = useOrder();
  return (
    <View>
      <Icon name={focused ? "receipt" : "receipt-outline"} size={24} color={color} />
      {count > 0 && (
        <View
          className="absolute -right-3 -top-1 min-w-[18px] items-center justify-center rounded-full bg-brand-green px-1"
          style={{ height: 18 }}
        >
          <Text className="text-[10px] font-bold text-white">{count}</Text>
        </View>
      )}
    </View>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: "#fff", borderTopColor: colors.line },
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.inkFaint,
      }}
    >
      <Tab.Screen
        name="Grid"
        component={GridScreen}
        options={{
          tabBarLabel: "Shop",
          tabBarIcon: tabIcon("storefront-outline", "storefront"),
        }}
      />
      <Tab.Screen
        name="Collections"
        component={CollectionsScreen}
        options={{
          tabBarLabel: "Categories",
          tabBarIcon: tabIcon("grid-outline", "grid"),
        }}
      />
      <Tab.Screen
        name="Stroll"
        component={StrollScreen}
        options={{
          tabBarLabel: "Stroll",
          tabBarIcon: tabIcon("shuffle-outline", "shuffle"),
        }}
      />
      <Tab.Screen
        name="Order"
        component={OrderScreen}
        options={{
          tabBarLabel: "Order",
          tabBarIcon: ({ focused, color }) => <OrderIcon focused={focused} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
