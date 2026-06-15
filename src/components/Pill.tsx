import { Text, TouchableOpacity, View } from "react-native";
import { colors } from "../theme/colors";
import Icon, { type IconName } from "./Icon";

/** A small rounded filter/sort chip with optional leading + trailing icons and a count badge. */
export default function Pill({
  label,
  icon,
  trailingIcon,
  active = false,
  badge,
  onPress,
}: {
  label: string;
  icon?: IconName;
  trailingIcon?: IconName;
  active?: boolean;
  badge?: number;
  onPress: () => void;
}) {
  const fg = active ? colors.green : colors.ink;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.6}
      accessibilityRole="button"
      className={`flex-row items-center gap-1.5 rounded-full border px-3 py-2 ${
        active ? "border-brand-green bg-brand-green/10" : "border-[#E0DDD3] bg-white"
      }`}
    >
      {icon ? <Icon name={icon} size={15} color={fg} /> : null}
      <Text className={`text-sm font-semibold ${active ? "text-brand-green" : "text-[#1A1A1A]"}`}>
        {label}
      </Text>
      {badge != null && badge > 0 ? (
        <View className="h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-green px-1">
          <Text className="text-[11px] font-bold text-white">{badge}</Text>
        </View>
      ) : null}
      {trailingIcon ? <Icon name={trailingIcon} size={14} color={fg} /> : null}
    </TouchableOpacity>
  );
}
