import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { colors } from "../theme";
import MainTabs from "./MainTabs";
import {
  AboutScreen,
  AccountScreen,
  CategoryScreen,
  DonateScreen,
  OrderConfirmedScreen,
  OrderScreen,
  ProductScreen,
} from "../screens";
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
        name="Order"
        component={OrderScreen}
        options={{ title: "Your order", headerBackTitle: "Back" }}
      />
      <Stack.Screen
        name="Account"
        component={AccountScreen}
        options={{ title: "Account", headerBackTitle: "Back" }}
      />
      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{ title: "About", headerBackTitle: "Back" }}
      />
      <Stack.Screen
        name="Donate"
        component={DonateScreen}
        options={{ title: "Donate", headerBackTitle: "Back" }}
      />
      <Stack.Screen
        name="OrderConfirmed"
        component={OrderConfirmedScreen}
        options={{ headerShown: false, presentation: "modal" }}
      />
    </Stack.Navigator>
  );
}
