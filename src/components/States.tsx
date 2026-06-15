import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { colors } from "../theme/colors";

export function Loading({ label }: { label?: string }) {
  return (
    <View className="flex-1 items-center justify-center gap-3 p-8">
      <ActivityIndicator color={colors.green} />
      {label ? <Text className="text-sm text-[#5C5C5C]">{label}</Text> : null}
    </View>
  );
}

export function EmptyState({
  emoji = "🧺",
  title,
  subtitle,
}: {
  emoji?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <View className="flex-1 items-center justify-center gap-2 p-10">
      <Text className="text-5xl">{emoji}</Text>
      <Text className="text-center text-lg font-bold text-[#1A1A1A]">{title}</Text>
      {subtitle ? (
        <Text className="text-center text-sm text-[#5C5C5C]">{subtitle}</Text>
      ) : null}
    </View>
  );
}

export function ErrorView({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <View className="flex-1 items-center justify-center gap-3 p-10">
      <Text className="text-5xl">😵</Text>
      <Text className="text-center text-lg font-bold text-[#1A1A1A]">
        Something went sideways
      </Text>
      {message ? (
        <Text className="text-center text-sm text-[#5C5C5C]">{message}</Text>
      ) : null}
      {onRetry ? (
        <Pressable
          onPress={onRetry}
          className="mt-2 rounded-full bg-brand-green px-6 py-3"
        >
          <Text className="font-semibold text-white">Try again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
