import type { ReactNode } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/** A simple slide-up bottom sheet with a dimmed backdrop. */
export default function BottomSheet({
  visible,
  title,
  onClose,
  children,
  footer,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable className="flex-1 bg-black/40" onPress={onClose} />
      <View className="absolute bottom-0 left-0 right-0 max-h-[80%] rounded-t-3xl bg-white">
        <View className="flex-row items-center justify-between border-b border-[#ECEAE3] px-5 py-4">
          <Text className="text-lg font-extrabold text-[#1A1A1A]">{title}</Text>
          <Pressable onPress={onClose} hitSlop={10}>
            <Text className="text-2xl leading-6 text-[#9CA3AF]">✕</Text>
          </Pressable>
        </View>
        {children}
        {footer ? (
          <SafeAreaView edges={["bottom"]} className="border-t border-[#ECEAE3] px-5 py-3">
            {footer}
          </SafeAreaView>
        ) : (
          <SafeAreaView edges={["bottom"]} />
        )}
      </View>
    </Modal>
  );
}
