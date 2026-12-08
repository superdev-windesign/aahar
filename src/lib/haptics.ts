import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Small vibrations on the phone; nothing on the web. Never throws. */
const on = Platform.OS !== 'web';
const run = (p: () => Promise<void>) => { if (on) p().catch(() => {}); };

export const haptic = {
  /** Switching a tab or option. */
  select: () => run(() => Haptics.selectionAsync()),
  /** Ticking or unticking something. */
  tap: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Picking up a dish to drag. */
  lift: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  /** A thing finished: meal cooked, all steps done, swap made. */
  done: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** Not allowed, like dropping a dish where it cannot go. */
  no: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};
