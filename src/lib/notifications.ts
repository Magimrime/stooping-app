import type * as NotificationsModule from "expo-notifications";
import { isRunningInExpoGo } from "expo";
import { Platform } from "react-native";

// Local (on-device) scheduled reminders — two recurring weekly reminders mirror
// the store's rhythm: confirm by Friday, pick up Sunday 2–3PM.
//
// IMPORTANT: expo-notifications removed push support from Expo Go on Android in
// SDK 53+, and its auto-registration side-effect *throws at import time* there.
// So we must NOT statically import it. We lazily require it only when supported,
// which lets the app run in Expo Go (reminders become no-ops) while working fully
// in a development build and on iOS.

type Notifications = typeof NotificationsModule;

const CHANNEL_ID = "pickup_reminders";

export const PICKUP_INFO = {
  window: "Sunday 2–3PM",
  location: "Security Public Storage",
  city: "El Cerrito",
} as const;

/** True everywhere except Android + Expo Go (where the library can't load). */
export const notificationsSupported = !(
  Platform.OS === "android" && isRunningInExpoGo()
);

let cached: Notifications | null | undefined;
function getNotifications(): Notifications | null {
  if (!notificationsSupported) return null;
  if (cached === undefined) {
    // Dynamic require so the throwing side-effect never runs when unsupported.
    cached = require("expo-notifications") as Notifications;
  }
  return cached;
}

/** Call once at app start: show banners in-foreground + create the Android channel. */
export async function configureNotifications(): Promise<void> {
  const N = getNotifications();
  if (!N) return;
  N.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === "android") {
    await N.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Pickup Reminders",
      importance: N.AndroidImportance.HIGH,
      lightColor: "#4A7C59",
    });
  }
}

/** Ask for permission; returns true if granted. */
export async function ensurePermission(): Promise<boolean> {
  const N = getNotifications();
  if (!N) return false;
  const current = await N.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const req = await N.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: true, allowSound: true },
  });
  return req.granted;
}

function channelArg() {
  return Platform.OS === "android" ? { channelId: CHANNEL_ID } : {};
}

/**
 * Schedule the two pickup reminders for a confirmed order. Recurring weekly so the
 * shopper keeps getting them until the next pickup. Returns the scheduled ids
 * (empty if notifications aren't available in this environment).
 */
export async function scheduleOrderReminders(orderNumber: string): Promise<string[]> {
  const N = getNotifications();
  if (!N) return [];
  const granted = await ensurePermission();
  if (!granted) return [];

  // Replace any previously scheduled reminders so they don't stack up.
  await N.cancelAllScheduledNotificationsAsync();

  const friday = await N.scheduleNotificationAsync({
    content: {
      title: "Don't forget your Stooping order 📦",
      body: `Order ${orderNumber} is reserved. Confirm you're coming for Sunday's free pickup!`,
    },
    trigger: {
      type: N.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 6, // Friday (1 = Sunday)
      hour: 10,
      minute: 0,
      ...channelArg(),
    },
  });

  const sunday = await N.scheduleNotificationAsync({
    content: {
      title: "Pickup day! 🛍️",
      body: `${PICKUP_INFO.window} today · ${PICKUP_INFO.location}, ${PICKUP_INFO.city}. See you there!`,
    },
    trigger: {
      type: N.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 1, // Sunday
      hour: 12,
      minute: 0,
      ...channelArg(),
    },
  });

  return [friday, sunday];
}

/** Fire a sample reminder in a few seconds — used to demo notifications on video. */
export async function sendDemoReminder(): Promise<boolean> {
  const N = getNotifications();
  if (!N) return false;
  const granted = await ensurePermission();
  if (!granted) return false;
  await N.scheduleNotificationAsync({
    content: {
      title: "Pickup day! 🛍️ (demo)",
      body: `${PICKUP_INFO.window} · ${PICKUP_INFO.location}, ${PICKUP_INFO.city}. See you there!`,
    },
    trigger: {
      type: N.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 3,
      ...channelArg(),
    },
  });
  return true;
}
