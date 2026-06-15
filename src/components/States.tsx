import { ActivityIndicator, Text, View } from "react-native";
import { colors } from "../theme/colors";
import { friendlyError, isConnectionError } from "../lib/format";
import Button from "./Button";
import Icon from "./Icon";

export function Loading({ label }: { label?: string }) {
  return (
    <View className="flex-1 items-center justify-center gap-3 p-8">
      <ActivityIndicator color={colors.green} />
      {label ? <Text className="text-sm text-[#5C5C5C]">{label}</Text> : null}
    </View>
  );
}

export function EmptyState({
  icon = "basket-outline",
  title,
  subtitle,
}: {
  icon?: import("./Icon").IconName;
  title: string;
  subtitle?: string;
}) {
  return (
    <View className="flex-1 items-center justify-center gap-3 p-10">
      <Icon name={icon} size={52} color={colors.inkFaint} />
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
  const offline = isConnectionError(message);
  return (
    <View className="flex-1 items-center justify-center gap-3 p-10">
      <Icon
        name={offline ? "cloud-offline-outline" : "sad-outline"}
        size={52}
        color={colors.inkFaint}
      />
      <Text className="text-center text-lg font-bold text-[#1A1A1A]">
        {offline ? "No internet connection" : "Something went sideways"}
      </Text>
      <Text className="text-center text-sm text-[#5C5C5C]">{friendlyError(message)}</Text>
      {onRetry ? (
        <Button
          label="Try again"
          icon="refresh"
          onPress={onRetry}
          fullWidth={false}
          className="mt-2"
        />
      ) : null}
    </View>
  );
}
