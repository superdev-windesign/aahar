import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

/** Choices offered to the cook, as minutes after midnight. */
export const REMIND_TIMES = [6 * 60, 7 * 60, 8 * 60];
export const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

/**
 * Sets (or with -1 clears) a daily local reminder to check today's menu.
 * It is scheduled on the phone, so it needs no server. Returns false if notifications were refused.
 */
export async function setCookReminder(minutes: number, hi: boolean): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (minutes < 0) return true;
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('menu', { name: hi ? 'आज का मेनू' : "Today's menu", importance: AndroidImportance.DEFAULT });
  }
  await Notifications.scheduleNotificationAsync({
    content: {
      title: hi ? 'आज का मेनू तैयार है' : "Today's menu is ready",
      body: hi ? 'देखें आज हर घर में क्या बनाना है।' : 'See what to cook in each home today.',
      data: { url: '/cook' },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: Math.floor(minutes / 60), minute: minutes % 60, channelId: 'menu' },
  });
  return true;
}

/** Opens the cook's menu when she taps the reminder. Returns a cleanup function. */
export function openOnTap(go: (url: string) => void): () => void {
  if (Platform.OS === 'web') return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener((r) => {
    const url = r.notification.request.content.data?.url;
    if (typeof url === 'string') go(url);
  });
  return () => sub.remove();
}
