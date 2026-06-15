import { Text, View } from "react-native";

const STATS: { value: string; label: string }[] = [
  { value: "10,000+", label: "items rescued" },
  { value: "$200K+", label: "diverted from landfill" },
  { value: "$0", label: "always" },
];

/** Hero header echoing the website's impact metrics + the free-store promise. */
export default function ImpactBanner() {
  return (
    <View className="mb-3 overflow-hidden rounded-3xl bg-brand-green p-5">
      <Text className="text-2xl font-extrabold text-white">Everything is free.</Text>
      <Text className="mt-1 text-sm text-white/80">
        Berkeley's stooping store — browse, reserve, and pick it up Sunday.
      </Text>
      <View className="mt-4 flex-row justify-between">
        {STATS.map((s) => (
          <View key={s.label} className="flex-1">
            <Text className="text-lg font-extrabold text-brand-yellow">{s.value}</Text>
            <Text className="text-[11px] leading-4 text-white/75">{s.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
