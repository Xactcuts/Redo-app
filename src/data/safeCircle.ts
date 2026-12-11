// Min trygga krets (REDO_PLAN.md Fas 3 #19, Premium) – 3–5 utvalda personer som du snabbt kan be ringa dig.
// Inga servrar: ett tryck öppnar sms-appen med ett färdigt "Kan du ringa mig?", och användaren skickar själv.
// Personerna och valet om position sparas bara på telefonen (prefix safeCircle:, finns i LOCAL_PREFIXES).
// Knappen Jag är i säkerhet (modul 32) visas också här, men den är alltid gratis via startsidan.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { normalizeSafe, type SafeRecipient } from './safeMessage';
import { dialable } from './safetyPlan';

export const CIRCLE_PREFIX = 'safeCircle:';
export const circleKey = (uid?: string | null) => `${CIRCLE_PREFIX}${uid ?? 'guest'}`;
export const MAX_CIRCLE = 5;

export type CirclePerson = SafeRecipient;
export type CircleSettings = { people: CirclePerson[]; includePosition: boolean };
export const EMPTY_CIRCLE: CircleSettings = { people: [], includePosition: false };

/** Samma regler som Jag är i säkerhet: giltiga fält, högst fem, inga helt tomma rader. */
export function normalizeCircle(raw: unknown): CircleSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const s = normalizeSafe({ recipients: r.people, includePosition: r.includePosition });
  return { people: s.recipients, includePosition: s.includePosition };
}

/** Personer med ett nummer som går att ringa eller skicka sms till. */
export const reachable = (s: CircleSettings) => s.people.filter((p) => dialable(p.phone).length >= 3);

export function callMeText(position?: { link: string }) {
  const place = position ? ` Här är jag: ${position.link}` : '';
  return `Kan du ringa mig?${place} /Skickat från REDO`;
}

export const CIRCLE_INTRO =
  'Välj de personer du litar mest på – de du vill nå först när något händer eller när du bara behöver prata. Ett tryck öppnar ett färdigt sms, och du trycker själv på skicka.';

export async function loadCircle(uid?: string | null): Promise<CircleSettings> {
  try {
    const raw = await AsyncStorage.getItem(circleKey(uid));
    return raw ? normalizeCircle(JSON.parse(raw)) : EMPTY_CIRCLE;
  } catch {
    return EMPTY_CIRCLE;
  }
}

export async function saveCircle(uid: string | null | undefined, s: CircleSettings) {
  await AsyncStorage.setItem(circleKey(uid), JSON.stringify(normalizeCircle(s)));
}
