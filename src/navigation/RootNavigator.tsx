import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { colors } from "../theme/colors";
import MainTabs from "./MainTabs";
import CategoryScreen from "../screens/CategoryScreen";
import OrderConfirmedScreen from "../screens/OrderConfirmedScreen";
import ProductScreen from "../screens/ProductScreen";
import type { RootStackParamList } from "../types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: colors.ink,
        headerStyle: { backgroundColor: colors.white },
        headerTitleStyle: { fontWeight: "700" },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.white },
      }}
    >
      <Stack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="Category"
        component={CategoryScreen}
        options={({ route }) => ({ title: route.params.title, headerBackTitle: "Back" })}
      />
      <Stack.Screen
        name="Product"
        component={ProductScreen}
        options={({ route }) => ({ title: route.params.title ?? "Item", headerBackTitle: "Back" })}
      />
      <Stack.Screen
        name="OrderConfirmed"
        component={OrderConfirmedScreen}
        options={{ headerShown: false, presentation: "modal" }}
      />
    </Stack.Navigator>
  );
}
