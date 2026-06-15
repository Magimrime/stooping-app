import { Text, View } from "react-native";

type Tone = "green" | "yellow" | "muted" | "danger";

const TONES: Record<Tone, { box: string; text: string }> = {
  green: { box: "bg-brand-green/10", text: "text-brand-green" },
  yellow: { box: "bg-brand-yellow/25", text: "text-[#8a6d00]" },
  muted: { box: "bg-black/5", text: "text-[#5C5C5C]" },
  danger: { box: "bg-red-50", text: "text-red-600" },
};

export default function Badge({
  label,
  tone = "muted",
}: {
  label: string;
  tone?: Tone;
}) {
  const t = TONES[tone];
  return (
    <View className={`self-start rounded-full px-2.5 py-1 ${t.box}`}>
      <Text className={`text-xs font-semibold ${t.text}`}>{label}</Text>
    </View>
  );
}
