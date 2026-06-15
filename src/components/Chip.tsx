import { Pressable, Text } from "react-native";

export default function Chip({
  label,
  active = false,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`mr-2 mb-2 rounded-full border px-4 py-2 ${
        active
          ? "border-brand-green bg-brand-green"
          : "border-[#E0DDD3] bg-white"
      }`}
    >
      <Text
        className={`text-sm font-semibold ${
          active ? "text-white" : "text-[#1A1A1A]"
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
