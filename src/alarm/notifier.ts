// Larmmodulen – DEMO. Så når larmet telefonen.
// I demon: en lokal notis i den egna telefonen (AlarmDemoModule.kt). Inget skickas över nätet
// och inget ringer. En riktig version byter ut `demoNotifier` mot push från en server.
import { NativeModules, PermissionsAndroid, Platform } from 'react-native';
import { SENDER, notificationBody, notificationTitle } from './alarmTexts';
import { ALARM_TYPES, type Alarm, type AlarmType } from './types';

type AlarmDemoNative = {
  notificationsEnabled(): Promise<boolean>;
  schedule(title: string, body: string, sender: string, url: string, delayMs: number): Promise<boolean>;
  cancel(): void;
  setBrightness(value: number): void;
  fullScreenAllowed(): Promise<boolean>;
  openFullScreenSettings(): void;
  releaseLockScreen(): void;
  silence(): Promise<'silent' | 'settings'>;
};

const native = (): AlarmDemoNative | undefined => NativeModules.AlarmDemo;

// ---- Länken i notisen ------------------------------------------------------------------------

const SCHEME = 'mentalhealthapp://alarm-demo';

export type AlarmLink = { id: string; type: AlarmType; message?: string; building?: string; place?: string };

export function alarmUrl(alarm: AlarmLink) {
  const q = [`id=${encodeURIComponent(alarm.id)}`, `type=${alarm.type}`];
  for (const key of ['message', 'building', 'place'] as const) {
    const v = alarm[key]?.trim();
    if (v) q.push(`${key}=${encodeURIComponent(v)}`);
  }
  return `${SCHEME}?${q.join('&')}`;
}

/** Läser länken från notisen. Allt annat än en larmlänk ger null. */
export function parseAlarmUrl(url: string | null | undefined): AlarmLink | null {
  if (!url || !url.startsWith(`${SCHEME}?`)) return null;
  const params: Record<string, string> = {};
  for (const part of url.slice(SCHEME.length + 1).split('&')) {
    const [k, v = ''] = part.split('=');
    try {
      params[k] = decodeURIComponent(v);
    } catch {
      return null;
    }
  }
  const type = params.type as AlarmType;
  if (!ALARM_TYPES.includes(type) || !params.id) return null;
  return { id: params.id, type, message: params.message || undefined, building: params.building || undefined, place: params.place || undefined };
}

// ---- Skicka ------------------------------------------------------------------------------------

export type SendResult = 'notification' | 'inApp' | 'noPermission';

/** Ber om lov att visa notiser (Android 13+). */
export async function ensureNotificationPermission(): Promise<boolean> {
  const mod = native();
  if (Platform.OS !== 'android' || !mod) return false;
  if (Number(Platform.Version) >= 33) {
    const res = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS, {
      title: 'Visa larmnotiser (DEMO)?',
      message: 'Demon av larmmodulen visar larmet som en notis i den här telefonen. Inget skickas någonstans.',
      buttonPositive: 'Tillåt',
      buttonNegative: 'Inte nu',
    });
    if (res !== PermissionsAndroid.RESULTS.GRANTED) return false;
  }
  return mod.notificationsEnabled().catch(() => false);
}

/**
 * Skickar demolarmet till den egna telefonen efter `delayS` sekunder.
 * Utan inbyggd modul (iOS, tester) eller utan behörighet visas larmskärmen direkt i appen
 * via `openInApp` när fördröjningen har gått.
 */
export async function sendDemoAlarm(alarm: Alarm, delayS: number, openInApp: () => void): Promise<SendResult> {
  const mod = native();
  const granted = mod ? await ensureNotificationPermission() : false;
  if (mod && granted) {
    await mod.schedule(notificationTitle(alarm.type), notificationBody(alarm), SENDER, alarmUrl(alarm), delayS * 1000);
    return 'notification';
  }
  inAppTimer = setTimeout(openInApp, delayS * 1000);
  return mod ? 'noPermission' : 'inApp';
}

let inAppTimer: ReturnType<typeof setTimeout> | undefined;

export function cancelDemoAlarm() {
  if (inAppTimer) clearTimeout(inAppTimer);
  inAppTimer = undefined;
  native()?.cancel();
}

// ---- Telefonen ------------------------------------------------------------------------------------

/** Ljusstyrka 0–1 i appen. Negativt värde återställer telefonens vanliga ljusstyrka. */
export const setScreenBrightness = (value: number) => native()?.setBrightness(value);

/** "silent" om telefonen nu är ljudlös, "settings" om inställningen för Stör ej öppnades. */
export async function silencePhone(): Promise<'silent' | 'settings' | 'unsupported'> {
  const mod = native();
  if (!mod) return 'unsupported';
  return mod.silence().catch(() => 'unsupported' as const);
}

/**
 * Får larmet tända skärmen och visas över låsskärmen (fullskärmslarm)? Android 14+ kan kräva
 * att användaren tillåter det. Utan inbyggd modul svarar den true (inget att visa).
 */
export async function fullScreenAllowed(): Promise<boolean> {
  const mod = native();
  if (!mod) return true;
  return mod.fullScreenAllowed().catch(() => true);
}

export const openFullScreenSettings = () => native()?.openFullScreenSettings();

/** Larmskärmen stängs – appen visas inte längre ovanpå låsskärmen. */
export const releaseLockScreen = () => native()?.releaseLockScreen();
