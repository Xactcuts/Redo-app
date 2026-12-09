// Jag är i säkerhet (REDO_PLAN.md modul 32) – ett färdigt sms till utvalda personer.
// Inga servrar: telefonens egen sms-app öppnas med mottagare och text ifyllda, och användaren trycker själv på skicka.
// Mottagarna och valet om position sparas bara på telefonen (prefix safeMessage:, finns i LOCAL_PREFIXES).
// Senare (fas 4, Enterprise): samma knapp kan rapportera till organisationens larmcentral.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { dialable } from './safetyPlan';

export const SAFE_PREFIX = 'safeMessage:';
export const safeKey = (uid?: string | null) => `${SAFE_PREFIX}${uid ?? 'guest'}`;
export const MAX_RECIPIENTS = 5;

export type SafeRecipient = { name: string; phone: string };
export type SafeSettings = { recipients: SafeRecipient[]; includePosition: boolean };
export const EMPTY_SAFE: SafeSettings = { recipients: [], includePosition: false };

const str = (v: unknown) => (typeof v === 'string' ? v : '');

/** Rensar sparad data: bara giltiga fält, högst MAX_RECIPIENTS, inga helt tomma rader. */
export function normalizeSafe(raw: unknown): SafeSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const list = Array.isArray(r.recipients) ? r.recipients : [];
  const recipients = list
    .map((c) => ({ name: str((c as SafeRecipient)?.name), phone: str((c as SafeRecipient)?.phone) }))
    .filter((c) => c.name.trim() || c.phone.trim())
    .slice(0, MAX_RECIPIENTS);
  return { recipients, includePosition: r.includePosition === true };
}

/** Mottagare som har ett nummer som går att skicka till. */
export const sendable = (s: SafeSettings) => s.recipients.filter((c) => dialable(c.phone).length >= 3);

export function safeText(position?: { latitude: number; longitude: number; link: string }) {
  const place = position ? ` Här är jag: ${position.link}` : '';
  return `Jag är i säkerhet.${place} /Skickat från REDO`;
}

/**
 * sms-länk till flera mottagare. Android tar emot numren kommaseparerade efter `sms:`.
 * iOS behöver formen `sms:/open?addresses=` för att fler än en mottagare ska fyllas i.
 */
export function groupSmsUrl(phones: string[], body: string, os: string = Platform.OS) {
  const nums = phones.map(dialable).filter(Boolean).join(',');
  const text = encodeURIComponent(body);
  return os === 'ios' ? `sms:/open?addresses=${nums}&body=${text}` : `sms:${nums}?body=${text}`;
}

export async function loadSafe(uid?: string | null): Promise<SafeSettings> {
  try {
    const raw = await AsyncStorage.getItem(safeKey(uid));
    return raw ? normalizeSafe(JSON.parse(raw)) : EMPTY_SAFE;
  } catch {
    return EMPTY_SAFE;
  }
}

export async function saveSafe(uid: string | null | undefined, s: SafeSettings) {
  await AsyncStorage.setItem(safeKey(uid), JSON.stringify(normalizeSafe(s)));
}
