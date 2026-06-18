import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image } from "expo-image";
import * as Linking from "expo-linking";
import { Text, TouchableOpacity, View } from "react-native";
import { serif } from "../theme/colors";
import type { RootStackParamList } from "../types";

type Nav = NativeStackNavigationProp<RootStackParamList>;
const SITE = "https://berkeleystooping.org";
const CONTACT_EMAIL = "admin@berkeleystooping.org";

/** App-native footer (intentionally distinct from the website's column layout). */
export default function Footer() {
  const navigation = useNavigation<Nav>();
  const open = (url: string) => Linking.openURL(url).catch(() => {});

  const links: { label: string; onPress: () => void }[] = [
    { label: "About Us", onPress: () => navigation.navigate("About") },
    { label: "Our Team", onPress: () => open(SITE) },
    { label: "Featured Branches", onPress: () => open(SITE) },
    { label: "Happy Customers", onPress: () => open(SITE) },
    { label: "FAQs", onPress: () => open(SITE) },
    { label: "Donate", onPress: () => navigation.navigate("Donate") },
    { label: "Become a Branch Director", onPress: () => open(SITE) },
    { label: "Contact", onPress: () => open(`mailto:${CONTACT_EMAIL}`) },
    { label: "Privacy Choices", onPress: () => open(SITE) },
  ];

  return (
    <View className="items-center bg-brand-green px-6 pb-7 pt-9">
      <View className="h-14 w-14 items-center justify-center rounded-full bg-white">
        <Image
          source={require("../../assets/stooping-logo.png")}
          contentFit="contain"
          style={{ width: 34, height: 34 }}
        />
      </View>
      <Text className="mt-3 text-xl text-white" style={{ fontFamily: serif }}>
        Stooping Club Berkeley
      </Text>
      <Text className="mt-1 text-sm text-white/80">Everything is free, always. 🌱</Text>

      <View className="mt-5 flex-row flex-wrap items-center justify-center">
        {links.map((l) => (
          <TouchableOpacity
            key={l.label}
            onPress={l.onPress}
            activeOpacity={0.6}
            className="px-3 py-1.5"
          >
            <Text className="text-sm text-white/85">{l.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View className="my-5 h-px w-24 bg-white/20" />

      <Text className="text-center text-xs leading-5 text-white/60">
        © 2026 Stooping Club Berkeley · Branch of Stooping Club Foundation
      </Text>
      <Text className="mt-0.5 text-center text-xs text-white/60">
        Registered 501(c)(3) nonprofit · Tax ID 41-5089872
      </Text>
      <TouchableOpacity onPress={() => open(SITE)} activeOpacity={0.6} className="mt-3">
        <Text className="text-xs text-white/60 underline">Terms and Policies</Text>
      </TouchableOpacity>
    </View>
  );
}
