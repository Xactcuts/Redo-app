// Säsongspåminnelser – kopplingen till telefonen. Bara lokala notiser (ReminderModule.kt på Android).
// Inget skickas över nätet. iPhone saknar modulen än, och då är påminnelserna inte tillgängliga.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules, PermissionsAndroid, Platform } from 'react-native';
import { REMINDER_STORAGE_KEY, parseEnabled, upcoming, type ReminderId } from '../data/reminders';

type RemindersNative = {
  sync(json: string): Promise<boolean>;
  notificationsEnabled(): Promise<boolean>;
};

const native = (): RemindersNative | undefined => (Platform.OS === 'android' ? NativeModules.Reminders : undefined);

/** Finns påminnelser på den här telefonen? (Android med appens egen modul.) */
export const remindersSupported = () => !!native();

export async function loadEnabled(): Promise<ReminderId[]> {
  return parseEnabled(await AsyncStorage.getItem(REMINDER_STORAGE_KEY));
}

export async function saveEnabled(ids: ReminderId[]) {
  if (ids.length) await AsyncStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(ids));
  else await AsyncStorage.removeItem(REMINDER_STORAGE_KEY);
  await syncReminders(ids);
}

/** Lägger in de påslagna påminnelserna på telefonen och tar bort resten. */
export async function syncReminders(ids?: ReminderId[], now = new Date()) {
  const mod = native();
  if (!mod) return false;
  const list = ids ?? (await loadEnabled());
  await mod.sync(JSON.stringify(upcoming(list, now)));
  return true;
}

/** Ber om lov att visa notiser (Android 13+). Frågas först när användaren slår på en påminnelse. */
export async function ensureReminderPermission(): Promise<boolean> {
  const mod = native();
  if (!mod) return false;
  if (Number(Platform.Version) >= 33) {
    const res = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS, {
      title: 'Tillåta påminnelser?',
      message: 'REDO visar påminnelserna som notiser i den här telefonen. Inget skickas någonstans.',
      buttonPositive: 'Tillåt',
      buttonNegative: 'Inte nu',
    });
    if (res !== PermissionsAndroid.RESULTS.GRANTED) return false;
  }
  return mod.notificationsEnabled().catch(() => false);
}
