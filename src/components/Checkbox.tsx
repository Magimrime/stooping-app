import { Pressable, Text, View } from "react-native";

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
    <Pressable onPress={onToggle} className="flex-row items-center gap-3 py-3">
      <View
        className={`h-6 w-6 items-center justify-center rounded-md border-2 ${
          checked ? "border-brand-green bg-brand-green" : "border-[#CBC8BE] bg-white"
        }`}
      >
        {checked ? <Text className="text-sm font-bold text-white">✓</Text> : null}
      </View>
      <Text className="flex-1 text-base text-[#1A1A1A]">{label}</Text>
    </Pressable>
  );
}
