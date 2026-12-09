// Larmmodulen – DEMO. Delat läge: roll, telefonens tillhörighet, lägesbild per byggnad och logg.
// Tillhörighet, roll och logg sparas lokalt i telefonen. Inget skickas någonstans.
// En riktig version hämtar lägesbild och logg från servern (se backend.ts).
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BUILDINGS } from './buildings';
import { DEFAULT_ROLE, ROLES } from './roles';
import type { BuildingStatus, LogEntry } from './types';

export const STORAGE = { membership: 'alarmDemo:membership', role: 'alarmDemo:role', log: 'alarmDemo:log' };
export const MAX_LOG = 50;

export type AlarmState = {
  roleId: string;
  /** Byggnaderna som den här telefonen hör till. */
  membership: string[];
  /** Läget per byggnad efter det senaste larmet dit. */
  statuses: Record<string, BuildingStatus>;
  /** När den här telefonen svarade "I säkerhet", per larm (id). */
  selfSafe: Record<string, number>;
  log: LogEntry[];
};

const initial: AlarmState = { roleId: DEFAULT_ROLE, membership: [], statuses: {}, selfSafe: {}, log: [] };
let state: AlarmState = initial;
const listeners = new Set<() => void>();

export function setAlarmState(patch: Partial<AlarmState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export const getAlarmState = () => state;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useAlarmState = () => useSyncExternalStore(subscribe, getAlarmState, getAlarmState);

const save = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});

/** Läser sparad roll, tillhörighet och logg. */
export async function loadAlarmDemo() {
  try {
    const [m, r, l] = await Promise.all([
      AsyncStorage.getItem(STORAGE.membership),
      AsyncStorage.getItem(STORAGE.role),
      AsyncStorage.getItem(STORAGE.log),
    ]);
    const ids = new Set(BUILDINGS.map((b) => b.id));
    const membership = m ? (JSON.parse(m) as string[]).filter((id) => ids.has(id)) : [];
    const roleId = r && ROLES.some((x) => x.id === JSON.parse(r)) ? (JSON.parse(r) as string) : DEFAULT_ROLE;
    const log = l ? (JSON.parse(l) as LogEntry[]) : [];
    setAlarmState({ membership, roleId, log });
  } catch {}
}

export function setMembership(ids: string[]) {
  setAlarmState({ membership: ids });
  save(STORAGE.membership, ids);
}

export function toggleMembership(id: string) {
  const m = state.membership;
  setMembership(m.includes(id) ? m.filter((x) => x !== id) : [...m, id]);
}

export function setRole(roleId: string) {
  setAlarmState({ roleId });
  save(STORAGE.role, roleId);
}

export function addLog(entry: LogEntry) {
  const log = [entry, ...state.log].slice(0, MAX_LOG);
  setAlarmState({ log });
  save(STORAGE.log, log);
}

export function clearLog() {
  setAlarmState({ log: [] });
  save(STORAGE.log, []);
}

/** Den här telefonen svarar "I säkerhet" på larmet med id `alarmId`. */
export function markSelfSafe(alarmId: string, now = Date.now()) {
  if (state.selfSafe[alarmId]) return;
  setAlarmState({ selfSafe: { ...state.selfSafe, [alarmId]: now } });
}

/** Avslutar demolarmen: lägesbilden töms. Tillhörighet, roll och logg finns kvar. */
export function resetStatuses() {
  setAlarmState({ statuses: {}, selfSafe: {} });
}

/** Bara för tester. */
export function resetAlarmDemo() {
  state = initial;
  listeners.forEach((l) => l());
}
