import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text, View } from "react-native";
import { colors } from "../theme/colors";
import { useOrder } from "../store/OrderProvider";
import CollectionsScreen from "../screens/CollectionsScreen";
import GridScreen from "../screens/GridScreen";
import OrderScreen from "../screens/OrderScreen";
import StrollScreen from "../screens/StrollScreen";
import type { MainTabParamList } from "../types";

const Tab = createBottomTabNavigator<MainTabParamList>();

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: focused ? 24 : 20, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>
  );
}

function OrderIcon({ focused }: { focused: boolean }) {
  const { count } = useOrder();
  return (
    <View>
      <TabIcon emoji="🧾" focused={focused} />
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
          tabBarIcon: ({ focused }) => <TabIcon emoji="🛒" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Collections"
        component={CollectionsScreen}
        options={{
          tabBarLabel: "Categories",
          tabBarIcon: ({ focused }) => <TabIcon emoji="🗂️" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Stroll"
        component={StrollScreen}
        options={{
          tabBarLabel: "Stroll",
          tabBarIcon: ({ focused }) => <TabIcon emoji="🎲" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Order"
        component={OrderScreen}
        options={{
          tabBarLabel: "Order",
          tabBarIcon: ({ focused }) => <OrderIcon focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}
