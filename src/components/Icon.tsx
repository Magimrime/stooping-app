import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { colors } from "../theme/colors";

export type IconName = ComponentProps<typeof Ionicons>["name"];

/** Thin wrapper over Ionicons for consistent vector icons (no emoji). */
export default function Icon({
  name,
  size = 20,
  color = colors.ink,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <Ionicons name={name} size={size} color={color} />;
}
