import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const ok = Platform.OS !== 'web';

export const tap = () => ok && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
export const press = () => ok && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
export const heavy = () => ok && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
export const success = () => ok && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
export const warn = () => ok && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
export const select = () => ok && Haptics.selectionAsync().catch(() => {});
