import * as Linking from "expo-linking";
import { ScrollView, Text, View } from "react-native";
import Button from "../components/Button";
import Icon, { type IconName } from "../components/Icon";
import { useToast } from "../components/Toast";
import { colors, serif } from "../theme/colors";

const DONATE_URL = "https://berkeleystooping.org/pages/donate";
const CONTACT_EMAIL = "admin@berkeleystooping.org";

function Reason({ icon, title, body }: { icon: IconName; title: string; body: string }) {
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

export default function DonateScreen() {
  const toast = useToast();

  const open = (url: string) =>
    Linking.openURL(url).catch(() =>
      toast.show({ title: "Couldn't open", message: "Try again in a moment.", variant: "error" })
    );

  return (
    <ScrollView className="flex-1 bg-white" contentContainerStyle={{ paddingBottom: 40 }}>
      <View className="bg-brand-green px-6 pb-7 pt-8">
        <Icon name="heart" size={30} color="#fff" />
        <Text className="mt-2 text-3xl leading-tight text-white" style={{ fontFamily: serif }}>
          Donate your finds
        </Text>
        <Text className="mt-3 text-base leading-6 text-white/85">
          Got something too good to toss? Donate it and we'll get it to a neighbor who
          needs it — completely free.
        </Text>
      </View>

      <Text className="px-6 pb-3 pt-7 text-xl text-[#1A1A1A]" style={{ fontFamily: serif }}>
        Why donate
      </Text>
      <View className="px-4">
        <Reason icon="leaf-outline" title="Keep it out of landfill" body="Every donation is one less usable item in the trash." />
        <Reason icon="people-outline" title="Help your neighbors" body="Your extras become free essentials for someone nearby." />
        <Reason icon="sparkles-outline" title="Give it a second life" body="Clothes, books, kitchenware, decor — it all finds a home." />
      </View>

      <Text className="px-6 pb-2 pt-5 text-xl text-[#1A1A1A]" style={{ fontFamily: serif }}>
        How to donate
      </Text>
      <Text className="px-6 pb-4 text-[15px] leading-6 text-[#444]">
        Reach out and we'll arrange a drop-off or pickup. Donations are accepted
        year-round and stay 100% free for the community.
      </Text>

      <View className="gap-3 px-5">
        <Button label="Donate an item" icon="gift-outline" onPress={() => open(DONATE_URL)} />
        <Button
          label="Email the team"
          icon="mail-outline"
          variant="secondary"
          onPress={() => open(`mailto:${CONTACT_EMAIL}`)}
        />
      </View>
    </ScrollView>
  );
}
