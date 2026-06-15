import { Text, TouchableOpacity, View } from "react-native";
import Icon from "./Icon";

/** A labeled checkbox row, mirroring the website's category filter list. */
export default function Checkbox({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onToggle}
      activeOpacity={0.6}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      className="flex-row items-center gap-3 py-3"
    >
      <View
        className={`h-6 w-6 items-center justify-center rounded-md border-2 ${
          checked ? "border-brand-green bg-brand-green" : "border-[#CBC8BE] bg-white"
        }`}
      >
        {checked ? <Icon name="checkmark" size={16} color="#fff" /> : null}
      </View>
      <Text className="flex-1 text-base text-[#1A1A1A]">{label}</Text>
    </TouchableOpacity>
  );
}
