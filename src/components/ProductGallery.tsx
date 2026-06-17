import { Image } from "expo-image";
import { useRef, useState } from "react";
import {
  Animated,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { colors } from "../theme/colors";
import Icon from "./Icon";

const BLURHASH = "L6Pj0^jE.AyE_3t7t7R**0o#DgR4";
const DOUBLE_TAP_MS = 280;
const ZOOM = 2.5;

/** One image that double-taps to zoom in / out. */
function GalleryImage({
  uri,
  size,
  onZoomChange,
}: {
  uri: string;
  size: number;
  onZoomChange: (zoomed: boolean) => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const zoomed = useRef(false);
  const lastTap = useRef(0);

  const handlePress = () => {
    const now = Date.now();
    if (now - lastTap.current < DOUBLE_TAP_MS) {
      lastTap.current = 0;
      const next = !zoomed.current;
      zoomed.current = next;
      onZoomChange(next);
      Animated.spring(scale, {
        toValue: next ? ZOOM : 1,
        useNativeDriver: true,
        friction: 6,
        tension: 80,
      }).start();
    } else {
      lastTap.current = now;
    }
  };

  return (
    <Pressable onPress={handlePress} style={{ width: size, height: size, overflow: "hidden" }}>
      <Animated.View style={{ width: size, height: size, transform: [{ scale }] }}>
        <Image
          source={{ uri }}
          placeholder={{ blurhash: BLURHASH }}
          contentFit="cover"
          transition={200}
          style={{ width: size, height: size }}
        />
      </Animated.View>
    </Pressable>
  );
}

/** Swipeable product image carousel with Amazon-style dots + double-tap zoom. */
export default function ProductGallery({ images, size }: { images: string[]; size: number }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  if (!images.length) {
    return (
      <View className="items-center justify-center bg-brand-cream" style={{ width: size, height: size }}>
        <Icon name="cube-outline" size={64} color={colors.inkFaint} />
      </View>
    );
  }

  return (
    <View className="bg-brand-cream" style={{ width: size, height: size }}>
      <ScrollView
        horizontal
        pagingEnabled
        scrollEnabled={!zoomed && images.length > 1}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e: NativeSyntheticEvent<NativeScrollEvent>) =>
          setIndex(Math.round(e.nativeEvent.contentOffset.x / size))
        }
      >
        {images.map((uri, i) => (
          <GalleryImage key={`${uri}-${i}`} uri={uri} size={size} onZoomChange={setZoomed} />
        ))}
      </ScrollView>

      {images.length > 1 && (
        <View className="absolute bottom-3 left-0 right-0 items-center">
          <View className="flex-row items-center gap-1.5 rounded-full bg-black/30 px-2.5 py-1.5">
            {images.map((_, i) => (
              <View
                key={i}
                className={`h-2 w-2 rounded-full ${i === index ? "bg-white" : "bg-white/45"}`}
              />
            ))}
          </View>
        </View>
      )}
    </View>
  );
}
