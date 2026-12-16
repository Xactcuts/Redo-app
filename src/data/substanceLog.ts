// Loggen i Alkohol & droger (Min användning).
// Beslut 2026-12-16: sparas bara på telefonen, aldrig i molnet – inte heller när konton kommer
// (dataskyddsprincip 2). Nyckel `substanceLog:{uid|guest}`, nyast först, högst MAX_ENTRIES poster.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SUBSTANCE_LOG_PREFIX = 'substanceLog:';
export const substanceLogKey = (uid?: string | null) => `${SUBSTANCE_LOG_PREFIX}${uid ?? 'guest'}`;

/** Äldre poster tas bort när loggen blir längre än så här. */
export const MAX_ENTRIES = 1000;

export const SUBSTANCE_LOG_PRIVACY =
  'Loggen sparas bara på den här telefonen – aldrig i molnet. Den följer med om du laddar ner din data i Inställningar. Du kan radera en rad eller hela loggen när du vill.';

export type LogEntry = {
  id: string;
  substance: string;
  amount: number;
  resisted: boolean;
  intensity: number | null;
  note: string | null;
  createdAtMs: number;
};

export type NewLogEntry = Omit<LogEntry, 'id' | 'createdAtMs'>;

function normalize(v: unknown): LogEntry | null {
  if (!v || typeof v !== 'object') return null;
  const e = v as Partial<LogEntry>;
  if (typeof e.id !== 'string' || typeof e.substance !== 'string' || typeof e.createdAtMs !== 'number') return null;
  return {
    id: e.id,
    substance: e.substance,
    amount: typeof e.amount === 'number' ? e.amount : 0,
    resisted: !!e.resisted,
    intensity: typeof e.intensity === 'number' ? e.intensity : null,
    note: typeof e.note === 'string' && e.note ? e.note : null,
    createdAtMs: e.createdAtMs,
  };
}

/** Läser loggen från telefonen, nyast först. */
export async function loadLog(uid?: string | null): Promise<LogEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(substanceLogKey(uid));
    const list = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return [];
    return list
      .map(normalize)
      .filter((e): e is LogEntry => e !== null)
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch {
    return [];
  }
}

async function write(uid: string | null | undefined, entries: LogEntry[]) {
  await AsyncStorage.setItem(substanceLogKey(uid), JSON.stringify(entries.slice(0, MAX_ENTRIES)));
}

/** Lägger till en rad och returnerar den nya loggen. */
export async function addEntry(uid: string | null | undefined, entry: NewLogEntry, now = Date.now()): Promise<LogEntry[]> {
  const current = await loadLog(uid);
  const added: LogEntry = { ...entry, id: `${now}-${Math.random().toString(36).slice(2, 8)}`, createdAtMs: now };
  const next = [added, ...current].sort((a, b) => b.createdAtMs - a.createdAtMs).slice(0, MAX_ENTRIES);
  await write(uid, next);
  return next;
}

/** Tar bort en rad och returnerar den nya loggen. */
export async function deleteEntry(uid: string | null | undefined, id: string): Promise<LogEntry[]> {
  const next = (await loadLog(uid)).filter((e) => e.id !== id);
  await write(uid, next);
  return next;
}

/** Raderar hela loggen från telefonen. */
export async function deleteLog(uid?: string | null) {
  await AsyncStorage.removeItem(substanceLogKey(uid));
}
