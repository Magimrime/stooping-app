import { ActivityIndicator, Text, TouchableOpacity } from "react-native";
import { colors } from "../theme/colors";
import Icon, { type IconName } from "./Icon";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const PAD: Record<Size, string> = { sm: "py-2 px-3", md: "py-3 px-4", lg: "py-4 px-5" };
const TEXT: Record<Size, string> = { sm: "text-xs", md: "text-sm", lg: "text-base" };

const CONTAINER: Record<Variant, string> = {
  primary: "bg-brand-green",
  secondary: "border-2 border-brand-green bg-white",
  ghost: "bg-transparent",
};
const LABEL: Record<Variant, string> = {
  primary: "text-white",
  secondary: "text-brand-green",
  ghost: "text-[#5C5C5C]",
};

function contentColor(variant: Variant): string {
  return variant === "primary" ? colors.white : variant === "secondary" ? colors.green : colors.inkSoft;
}

// Subtle green-tinted lift for primary CTAs so buttons feel tactile.
const PRIMARY_SHADOW = {
  shadowColor: colors.green,
  shadowOpacity: 0.28,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
  elevation: 3,
};

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
  /** Extra classes (e.g. "flex-1" inside a row). */
  className?: string;
  fullWidth?: boolean;
  rounded?: "full" | "xl";
}

/** The app's standard button — consistent shape + pressed/disabled feedback. */
export default function Button({
  label,
  onPress,
  variant = "primary",
  size = "lg",
  disabled = false,
  loading = false,
  icon,
  className = "",
  fullWidth = true,
  rounded = "xl",
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      accessibilityRole="button"
      style={variant === "primary" && !isDisabled ? PRIMARY_SHADOW : undefined}
      className={`flex-row items-center justify-center gap-2 ${rounded === "full" ? "rounded-full" : "rounded-xl"} ${PAD[size]} ${CONTAINER[variant]} ${fullWidth ? "w-full" : "self-center"} ${isDisabled ? "opacity-50" : ""} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={contentColor(variant)} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={size === "lg" ? 18 : 16} color={contentColor(variant)} /> : null}
          <Text className={`font-bold ${TEXT[size]} ${LABEL[variant]}`}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

export interface IconButtonProps {
  name: IconName;
  onPress: () => void;
  size?: number;
  color?: string;
  disabled?: boolean;
  hitSlop?: number;
  /** Extra classes for shape/background (e.g. a bordered circle). */
  className?: string;
  accessibilityLabel?: string;
}

/** Icon-only tappable with consistent press feedback. */
export function IconButton({
  name,
  onPress,
  size = 22,
  color = colors.inkSoft,
  disabled = false,
  hitSlop = 10,
  className = "",
  accessibilityLabel,
}: IconButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.5}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className={`${disabled ? "opacity-40" : ""} ${className}`}
    >
      <Icon name={name} size={size} color={color} />
    </TouchableOpacity>
  );
}
