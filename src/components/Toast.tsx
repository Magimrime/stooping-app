import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../theme/colors";
import Icon, { type IconName } from "./Icon";

type ToastVariant = "error" | "success" | "info";

interface ToastInput {
  message: string;
  title?: string;
  variant?: ToastVariant;
}

interface ToastContextValue {
  show: (t: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const META: Record<ToastVariant, { icon: IconName; color: string }> = {
  error: { icon: "alert-circle", color: "#C0362C" },
  success: { icon: "checkmark-circle", color: colors.green },
  info: { icon: "information-circle", color: colors.ink },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<(ToastInput & { variant: ToastVariant }) | null>(null);
  const anim = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const hide = useCallback(() => {
    Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }).start(
      ({ finished }) => finished && setToast(null)
    );
  }, [anim]);

  const show = useCallback(
    ({ message, title, variant = "info" }: ToastInput) => {
      if (timer.current) clearTimeout(timer.current);
      setToast({ message, title, variant });
      anim.setValue(0);
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 9, tension: 80 }).start();
      timer.current = setTimeout(hide, 3800);
    },
    [anim, hide]
  );

  const meta = toast ? META[toast.variant] : null;

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {toast && meta ? (
        <Animated.View
          pointerEvents="box-none"
          style={{
            position: "absolute",
            top: insets.top + 8,
            left: 0,
            right: 0,
            opacity: anim,
            transform: [
              { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) },
            ],
          }}
        >
          <TouchableOpacity
            activeOpacity={0.92}
            onPress={hide}
            accessibilityRole="alert"
            className="mx-4 flex-row items-center gap-3 rounded-2xl border border-[#ECEAE3] bg-white p-4"
            style={{
              shadowColor: "#000",
              shadowOpacity: 0.12,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 6 },
              elevation: 8,
            }}
          >
            <Icon name={meta.icon} size={24} color={meta.color} />
            <View className="flex-1">
              {toast.title ? (
                <Text className="text-sm font-extrabold text-[#1A1A1A]">{toast.title}</Text>
              ) : null}
              <Text className="text-sm leading-5 text-[#5C5C5C]">{toast.message}</Text>
            </View>
          </TouchableOpacity>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
