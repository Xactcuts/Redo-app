// Beredskapskollen på startsidan – samma sju frågor som på hemsidan getredo.app (REDO_TEMA.md avsnitt 4).
// Svaren sparas bara på telefonen (prefix readiness:). Varje "nej" leder till den modul som hjälper.
// Underlag: MCF och Krisinformation.se (hemberedskap för en vecka, minst 3 liter vatten per person och dygn),
// HLR-rådet. Samma källor som src/data/preparedness.ts och src/data/cpr.ts.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const READINESS_PREFIX = 'readiness:';
export const readinessKey = (uid?: string | null) => `${READINESS_PREFIX}${uid ?? 'guest'}`;

type Target =
  | { route: 'Home Preparedness'; params: { tab: 'list' | 'long' } }
  | { route: 'CPR'; params?: undefined }
  | { route: 'Family Plan'; params?: undefined }
  | { route: 'Volunteering'; params?: undefined }
  | { route: 'Mental Health'; params: { topic: 'worldWorry' } };

export type ReadinessQuestion = { id: string; text: string; fix: string; target: Target };

export const READINESS_QUESTIONS: ReadinessQuestion[] = [
  { id: 'water', text: 'Har du dricksvatten hemma för en vecka – minst 3 liter per person och dygn?', fix: 'Så mycket vatten behöver ni', target: { route: 'Home Preparedness', params: { tab: 'list' } } },
  { id: 'food', text: 'Har du mat som går att äta utan el i en vecka?', fix: 'Mat som klarar sig utan el', target: { route: 'Home Preparedness', params: { tab: 'list' } } },
  { id: 'heat', text: 'Kan du hålla värmen hemma om strömmen går?', fix: 'Värme när strömmen går', target: { route: 'Home Preparedness', params: { tab: 'long' } } },
  { id: 'radio', text: 'Har du en radio som går på batteri, vev eller solcell?', fix: 'Radio och information', target: { route: 'Home Preparedness', params: { tab: 'list' } } },
  { id: 'cash', text: 'Har du kontanter och mer än ett sätt att betala?', fix: 'Betala när systemen ligger nere', target: { route: 'Home Preparedness', params: { tab: 'long' } } },
  { id: 'cpr', text: 'Kan du ge HLR till en vuxen?', fix: 'Lär dig HLR steg för steg', target: { route: 'CPR' } },
  { id: 'meet', text: 'Vet din familj var ni ska mötas om mobilnätet ligger nere?', fix: 'Gör familjens krisplan', target: { route: 'Family Plan' } },
];

export type Answer = 'yes' | 'no';
export type ReadinessAnswers = Record<string, Answer>;

const IDS = READINESS_QUESTIONS.map((q) => q.id);

export function normalizeAnswers(raw: unknown): ReadinessAnswers {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out: ReadinessAnswers = {};
  for (const id of IDS) if (r[id] === 'yes' || r[id] === 'no') out[id] = r[id] as Answer;
  return out;
}

export const readinessScore = (a: ReadinessAnswers) => IDS.filter((id) => a[id] === 'yes').length;
export const answeredCount = (a: ReadinessAnswers) => IDS.filter((id) => a[id]).length;

/** Text vid resultat. Ingen röd färg och inga varningsord vid lågt resultat. */
export function readinessMessage(score: number) {
  if (score >= 7) return 'Starkt. Du är redo – hjälp nu någon i din närhet att bli det också.';
  if (score >= 4) return 'En bra grund, men det finns luckor. Vi tar dem en i taget.';
  return 'Du är inte ensam – de flesta har luckor. Börja med vatten och en plan.';
}

export async function loadAnswers(uid?: string | null): Promise<ReadinessAnswers> {
  try {
    const raw = await AsyncStorage.getItem(readinessKey(uid));
    return raw ? normalizeAnswers(JSON.parse(raw)) : {};
  } catch {
    return {};
  }
}

export async function saveAnswers(uid: string | null | undefined, a: ReadinessAnswers) {
  await AsyncStorage.setItem(readinessKey(uid), JSON.stringify(normalizeAnswers(a)));
}

