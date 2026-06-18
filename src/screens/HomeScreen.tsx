import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchCategories } from "../api/shopify";
import AppHeader from "../components/AppHeader";
import Button from "../components/Button";
import CategoryCard from "../components/CategoryCard";
import Footer from "../components/Footer";
import Icon, { type IconName } from "../components/Icon";
import { colors, serif } from "../theme/colors";
import type { Collection, RootStackParamList } from "../types";

type Nav = NativeStackNavigationProp<RootStackParamList>;

const STATS: { value: string; label: string }[] = [
  { value: "2,120", label: "unique items diverted from landfill" },
  { value: "368", label: "customers served" },
  { value: "15,000+", label: "items rescued" },
  { value: "$70,000+", label: "value kept in the community" },
];

const PARTNERS: { name: string; blurb: string }[] = [
  { name: "StopWaste", blurb: "Alameda County climate-education events on the power of reuse." },
  { name: "UC Berkeley Housing & Dining", blurb: "Diverted 65+ lbs of clothing in the first winter move-out." },
  { name: "YMCA Bayview–Hunters Point", blurb: "Sourced donations for a free grocery store serving 248 families." },
  { name: "Saint Anthony's Thrift", blurb: "Longest-standing partner, sharing inventory weekly." },
  { name: "Free Oakland Up", blurb: "Community free store and ongoing donation partner." },
];

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View className="items-center px-6 pb-4 pt-8">
      <Text className="text-center text-2xl text-[#1A1A1A]" style={{ fontFamily: serif }}>
        {title}
      </Text>
      {subtitle ? (
        <Text className="mt-1 text-center text-sm text-[#5C5C5C]">{subtitle}</Text>
      ) : null}
    </View>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <View className="w-1/2 px-2 py-3">
      <Text className="text-center text-3xl font-extrabold text-brand-green">{value}</Text>
      <Text className="mt-1 text-center text-xs leading-4 text-[#5C5C5C]">{label}</Text>
    </View>
  );
}

function PartnerRow({ name, blurb }: { name: string; blurb: string }) {
  return (
    <View className="mx-4 mb-3 flex-row gap-3 rounded-2xl border border-[#F0EEE7] bg-white p-4">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-brand-green/10">
        <Icon name="people-outline" size={20} color={colors.green} />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-bold text-[#1A1A1A]">{name}</Text>
        <Text className="mt-0.5 text-xs leading-4 text-[#5C5C5C]">{blurb}</Text>
      </View>
    </View>
  );
}

function MiniLink({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Button
      label={label}
      icon={icon}
      variant="secondary"
      size="md"
      fullWidth={false}
      className="flex-1"
      onPress={onPress}
    />
  );
}

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const [categories, setCategories] = useState<Collection[]>([]);

  useEffect(() => {
    // Feature the website's headline categories first, then fill to six.
    const FEATURED = ["Apparel", "Home Decor", "Kitchenware", "Home Improvement", "Accessories", "Toys & Games"];
    fetchCategories()
      .then((all) => {
        const ranked = [...all].sort((a, b) => {
          const ia = FEATURED.indexOf(a.title);
          const ib = FEATURED.indexOf(b.title);
          return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        });
        setCategories(ranked.slice(0, 6));
      })
      .catch(() => {});
  }, []);

  const goShop = () => navigation.navigate("Tabs", { screen: "Grid" });

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <AppHeader />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View className="bg-brand-green px-6 pb-8 pt-10">
          <Text className="text-center text-4xl leading-tight text-white" style={{ fontFamily: serif }}>
            Stooping Club Berkeley
          </Text>
          <Text className="mt-3 text-center text-base text-white/85">
            Berkeley's free store — everything is $0, always. Rescued from the curb,
            ready for a good home.
          </Text>
          <View className="mt-5 items-center">
            <Button
              label="Shop Now"
              icon="arrow-forward"
              variant="secondary"
              fullWidth={false}
              className="bg-white"
              onPress={goShop}
            />
          </View>
        </View>

        {/* Impact stats */}
        <View className="bg-[#FBF9F3] pb-6">
          <SectionTitle title="Our Impact at a Glance" />
          <View className="flex-row flex-wrap px-4">
            {STATS.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </View>
          <View className="mt-4 items-center px-6">
            <Button label="Shop all products" icon="pricetags-outline" fullWidth={false} onPress={goShop} />
          </View>
        </View>

        {/* Officially recognized */}
        <View className="items-center px-6 py-7">
          <View className="h-12 w-12 items-center justify-center rounded-full bg-brand-yellow/25">
            <Icon name="ribbon-outline" size={26} color="#8a6d00" />
          </View>
          <Text className="mt-3 text-xl text-[#1A1A1A]" style={{ fontFamily: serif }}>
            Officially Recognized
          </Text>
          <Text className="mt-1 text-center text-sm leading-5 text-[#5C5C5C]">
            Honored by mayoral proclamations from San Francisco and Oakland for our
            community impact and circular-economy mission.
          </Text>
        </View>

        {/* Meet the mascot */}
        <View className="mx-4 mt-1 flex-row items-center gap-4 rounded-3xl bg-brand-cream p-5">
          <Image
            source={require("../../assets/stoopy-mascot.png")}
            contentFit="contain"
            style={{ width: 88, height: 84 }}
          />
          <View className="flex-1">
            <Text className="text-base font-extrabold text-[#1A1A1A]">Hi, I'm Stoopy!</Text>
            <Text className="mt-1 text-sm leading-5 text-[#5C5C5C]">
              Every item you rescue is one less in the landfill. Browse free, reserve,
              and pick it up Sunday. Happy stooping! 🌱
            </Text>
          </View>
        </View>

        {/* Featured categories */}
        <SectionTitle title="Featured Categories" />
        <View className="flex-row flex-wrap gap-3 px-4">
          {categories.length === 0
            ? null
            : categories.map((c) => (
                <View key={c.id} style={{ width: "47.5%" }}>
                  <CategoryCard
                    item={c}
                    onPress={() =>
                      navigation.navigate("Category", { handle: c.handle, title: c.title })
                    }
                  />
                </View>
              ))}
        </View>
        <View className="mt-4 items-center px-6">
          <Button
            label="Browse all categories"
            icon="grid-outline"
            variant="secondary"
            fullWidth={false}
            onPress={() => navigation.navigate("Tabs", { screen: "Collections" })}
          />
        </View>

        {/* Partners */}
        <SectionTitle
          title="Community Reuse Partners"
          subtitle="Organizations we work with to expand reuse and strengthen communities."
        />
        {PARTNERS.map((p) => (
          <PartnerRow key={p.name} {...p} />
        ))}

        {/* Quick CTAs */}
        <View className="mb-8 mt-4 flex-row gap-3 px-4">
          <MiniLink icon="heart-outline" label="Donate" onPress={() => navigation.navigate("Donate")} />
          <MiniLink icon="leaf-outline" label="Our story" onPress={() => navigation.navigate("About")} />
        </View>

        {/* Site-style footer */}
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}
