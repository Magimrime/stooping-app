import "./global.css";
import { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import RootNavigator from "./src/navigation/RootNavigator";
import { OrderProvider } from "./src/store/OrderProvider";
import { ToastProvider } from "./src/components/Toast";
import { configureNotifications, ensurePermission } from "./src/lib/notifications";

export default function App() {
  useEffect(() => {
    configureNotifications()
      .then(() => ensurePermission())
      .catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <ToastProvider>
        <OrderProvider>
          <NavigationContainer>
            <StatusBar style="dark" />
            <RootNavigator />
          </NavigationContainer>
        </OrderProvider>
      </ToastProvider>
    </SafeAreaProvider>
  );
}
