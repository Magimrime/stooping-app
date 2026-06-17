import { ScrollView, Text, View } from "react-native";
import Icon, { type IconName } from "../components/Icon";
import { PICKUP_INFO } from "../lib/notifications";
import { colors, serif } from "../theme/colors";

function Step({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View className="mb-3 flex-row gap-3 rounded-2xl border border-[#F0EEE7] bg-white p-4">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-brand-green/10">
        <Icon name={icon} size={20} color={colors.green} />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-bold text-[#1A1A1A]">{title}</Text>
        <Text className="mt-0.5 text-sm leading-5 text-[#5C5C5C]">{body}</Text>
      </View>
    </View>
  );
}

export default function AboutScreen() {
  return (
    <ScrollView className="flex-1 bg-white" contentContainerStyle={{ paddingBottom: 40 }}>
      <View className="bg-brand-green px-6 pb-7 pt-8">
        <Text className="text-3xl leading-tight text-white" style={{ fontFamily: serif }}>
          The world's first free online chain store
        </Text>
        <Text className="mt-3 text-base leading-6 text-white/85">
          Stooping Club Berkeley rescues perfectly good items from the curb and gives
          them a second life — for free. No payments, no delivery, no catch.
        </Text>
      </View>

      <Text className="px-6 pb-3 pt-7 text-xl text-[#1A1A1A]" style={{ fontFamily: serif }}>
        How it works
      </Text>
      <View className="px-4">
        <Step icon="search-outline" title="1 · Browse" body="Explore live inventory in Shop, Categories, or take a Stroll." />
        <Step icon="cart-outline" title="2 · Add to order" body="Reserve what you love. Everything is $0.00 — always." />
        <Step
          icon="location-outline"
          title="3 · Pick up Sunday"
          body={`${PICKUP_INFO.window} at ${PICKUP_INFO.location}, ${PICKUP_INFO.city}.`}
        />
      </View>

      <Text className="px-6 pb-3 pt-5 text-xl text-[#1A1A1A]" style={{ fontFamily: serif }}>
        Our mission
      </Text>
      <Text className="px-6 text-[15px] leading-6 text-[#444]">
        We're a youth-led nonprofit fighting waste through a circular economy —
        diverting reusable goods from landfill, easing the cost of living, and proving
        that community generosity can be a store. The Berkeley flagship launched in
        January 2026 as part of a movement now spanning 20 cities and 6 countries.
      </Text>

      <View className="mx-4 mt-6 flex-row rounded-2xl bg-[#FBF9F3] p-5">
        <View className="flex-1 items-center">
          <Text className="text-2xl font-extrabold text-brand-green">10,000+</Text>
          <Text className="mt-1 text-center text-xs text-[#5C5C5C]">items diverted</Text>
        </View>
        <View className="flex-1 items-center">
          <Text className="text-2xl font-extrabold text-brand-green">$200K+</Text>
          <Text className="mt-1 text-center text-xs text-[#5C5C5C]">purchases avoided</Text>
        </View>
        <View className="flex-1 items-center">
          <Text className="text-2xl font-extrabold text-brand-green">$0</Text>
          <Text className="mt-1 text-center text-xs text-[#5C5C5C]">always</Text>
        </View>
      </View>
    </ScrollView>
  );
}
