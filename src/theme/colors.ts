// Brand palette sampled from berkeleystooping.org — clean white canvas, dark ink,
// with a warm thrift-store green/yellow/cream accent system.
export const colors = {
  green: "#4A7C59", // primary brand green
  greenDark: "#3A6347",
  yellow: "#F5C542", // accent / highlights
  cream: "#FFF8E7", // warm surface
  ink: "#1A1A1A", // primary text
  inkSoft: "#5C5C5C", // secondary text
  inkFaint: "#9CA3AF", // tertiary / disabled
  line: "#ECEAE3", // hairline borders
  surface: "#FFFFFF",
  white: "#FFFFFF",
} as const;

export type BrandColor = keyof typeof colors;

import { Platform } from "react-native";

/** Serif face for headlines — matches the website's editorial hero type. */
export const serif = Platform.select({ ios: "Georgia", android: "serif", default: "serif" });
