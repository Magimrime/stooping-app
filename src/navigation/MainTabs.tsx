import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import type { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { Pressable } from "react-native";
import { colors } from "../theme";
import { Icon, type IconName } from "../components";
import { CollectionsScreen, GridScreen, HomeScreen, StrollScreen } from "../screens";
import type { MainTabParamList } from "../types";

const Tab = createBottomTabNavigator<MainTabParamList>();

function tabIcon(base: IconName, filled: IconName) {
  return ({ focused, color }: { focused: boolean; color: string }) => (
    <Icon name={focused ? filled : base} size={24} color={color} />
  );
}

// Subtle, contained press feedback — replaces the default full-tab ripple.
function TabBarButton({
  children,
  style,
  onPress,
  onLongPress,
  accessibilityState,
  accessibilityLabel,
  testID,
}: BottomTabBarButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      onPress={onPress}
      onLongPress={onLongPress}
      android_ripple={null}
      style={({ pressed }) => [style, { opacity: pressed ? 0.6 : 1 }]}
    >
      {children}
    </Pressable>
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
        tabBarButton: (props) => <TabBarButton {...props} />,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: "Home", tabBarIcon: tabIcon("home-outline", "home") }}
      />
      <Tab.Screen
        name="Grid"
        component={GridScreen}
        options={{ tabBarLabel: "Shop", tabBarIcon: tabIcon("storefront-outline", "storefront") }}
      />
      <Tab.Screen
        name="Collections"
        component={CollectionsScreen}
        options={{ tabBarLabel: "Categories", tabBarIcon: tabIcon("grid-outline", "grid") }}
      />
      <Tab.Screen
        name="Stroll"
        component={StrollScreen}
        options={{ tabBarLabel: "Stroll", tabBarIcon: tabIcon("shuffle-outline", "shuffle") }}
      />
    </Tab.Navigator>
  );
}
