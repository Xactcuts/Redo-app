// Hitta din roll: förmågorna användaren har bockat i. Sparas bara på telefonen (prefix volunteerSkills:,
// finns i LOCAL_PREFIXES så att det följer med vid export och radering).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SKILLS, type Skill } from './volunteering';

export const VOLUNTEER_PREFIX = 'volunteerSkills:';
export const volunteerKey = (uid?: string | null) => `${VOLUNTEER_PREFIX}${uid ?? 'guest'}`;

const IDS = SKILLS.map((s) => s.id);

/** Bara kända förmågor, i samma ordning som SKILLS, utan dubbletter. */
export function normalizeSkills(raw: unknown): Skill[] {
  const list = Array.isArray(raw) ? raw : [];
  return IDS.filter((id) => list.includes(id));
}

export async function loadSkills(uid?: string | null): Promise<Skill[]> {
  try {
    const raw = await AsyncStorage.getItem(volunteerKey(uid));
    return raw ? normalizeSkills(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export async function saveSkills(uid: string | null | undefined, skills: Skill[]) {
  await AsyncStorage.setItem(volunteerKey(uid), JSON.stringify(normalizeSkills(skills)));
}
