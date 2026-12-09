import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebaseConfig';

// Säkerhetsplan enligt Stanley & Browns modell (används i svensk psykiatri).
export type Contact = { name: string; phone: string };

export type SafetyPlan = {
  warningSigns: string[];
  copingSelf: string[];
  distractions: string[];
  contacts: Contact[];
  professionals: Contact[];
  safeEnvironment: string[];
  reasons: string[];
  updatedAtMs: number;
};

export type ListKey = 'warningSigns' | 'copingSelf' | 'distractions' | 'safeEnvironment' | 'reasons';
export type ContactKey = 'contacts' | 'professionals';

export const emptyPlan = (): SafetyPlan => ({
  warningSigns: [],
  copingSelf: [],
  distractions: [],
  contacts: [],
  professionals: [],
  safeEnvironment: [],
  reasons: [],
  updatedAtMs: 0,
});

export const SECTIONS: (
  | { kind: 'list'; key: ListKey; step: number; title: string; hint: string; placeholder: string }
  | { kind: 'contacts'; key: ContactKey; step: number; title: string; hint: string; placeholder: string }
)[] = [
  {
    kind: 'list', key: 'warningSigns', step: 1, title: 'Mina varningssignaler',
    hint: 'Tankar, känslor eller situationer som brukar komma innan det blir svårt.',
    placeholder: 'T.ex. "jag drar mig undan" eller "jag sover dåligt"',
  },
  {
    kind: 'list', key: 'copingSelf', step: 2, title: 'Saker jag kan göra själv',
    hint: 'Sådant som brukar lugna dig eller ge en paus från tankarna.',
    placeholder: 'T.ex. promenad, musik, andningsövning, en dusch',
  },
  {
    kind: 'list', key: 'distractions', step: 3, title: 'Personer och platser som ger andra tankar',
    hint: 'Någon att prata om annat med, eller en plats där det finns folk omkring dig.',
    placeholder: 'T.ex. "fika med Sara" eller "biblioteket"',
  },
  {
    kind: 'contacts', key: 'contacts', step: 4, title: 'Personer jag kan be om hjälp',
    hint: 'Människor du litar på och kan berätta för att du mår dåligt.',
    placeholder: 'Namn',
  },
  {
    kind: 'contacts', key: 'professionals', step: 5, title: 'Vård och stöd jag kan kontakta',
    hint: 'T.ex. din vårdcentral, psykiatrisk mottagning eller behandlare. 1177 och 112 finns alltid.',
    placeholder: 'T.ex. "Vårdcentralen" eller namnet på din behandlare',
  },
  {
    kind: 'list', key: 'safeEnvironment', step: 6, title: 'Så gör jag min omgivning säkrare',
    hint: 'Vad du kan göra för att det ska vara svårare att skada dig när det är som värst – gärna tillsammans med någon du litar på.',
    placeholder: 'T.ex. "be någon förvara saker åt mig"',
  },
  {
    kind: 'list', key: 'reasons', step: 7, title: 'Det som är viktigast för mig',
    hint: 'Människor, djur, drömmar eller saker du ser fram emot – dina skäl att hålla ut.',
    placeholder: 'T.ex. "min lillebror", "katten", "resan i sommar"',
  },
];

export const isEmpty = (p: SafetyPlan) =>
  SECTIONS.every((s) => (p[s.key] as unknown[]).length === 0);

const localKey = (uid: string) => `safetyPlan:${uid}`;
const remoteRef = (uid: string) => doc(db, 'users', uid, 'safetyPlan', 'main');

function normalize(data: Partial<SafetyPlan> | null | undefined): SafetyPlan {
  const base = emptyPlan();
  if (!data) return base;
  for (const s of SECTIONS) {
    const v = data[s.key];
    if (Array.isArray(v)) (base as any)[s.key] = v;
  }
  base.updatedAtMs = typeof data.updatedAtMs === 'number' ? data.updatedAtMs : 0;
  return base;
}

/** Läser planen från telefonen (fungerar utan internet). */
export async function loadLocal(uid: string): Promise<SafetyPlan | null> {
  try {
    const raw = await AsyncStorage.getItem(localKey(uid));
    return raw ? normalize(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

/** Läser planen från Firestore. Returnerar null om den saknas eller om det inte går att nå servern. */
export async function loadRemote(uid: string): Promise<SafetyPlan | null> {
  try {
    const snap = await getDoc(remoteRef(uid));
    return snap.exists() ? normalize(snap.data() as Partial<SafetyPlan>) : null;
  } catch {
    return null;
  }
}

/** Sparar först på telefonen, sedan i Firestore. Returnerar om synken till Firestore lyckades. */
export async function savePlan(uid: string, plan: SafetyPlan): Promise<{ synced: boolean }> {
  const stamped = { ...plan, updatedAtMs: Date.now() };
  await AsyncStorage.setItem(localKey(uid), JSON.stringify(stamped));
  try {
    await setDoc(remoteRef(uid), stamped);
    return { synced: true };
  } catch {
    return { synced: false };
  }
}

// ---- Trygghetsplan för barn och unga (enklare version) ----------------------
export type ChildPlan = {
  worries: string[];
  feelBetter: string[];
  adults: Contact[];
  safePlaces: string[];
  updatedAtMs: number;
};

export const emptyChildPlan = (): ChildPlan => ({ worries: [], feelBetter: [], adults: [], safePlaces: [], updatedAtMs: 0 });
export const isChildPlanEmpty = (p: ChildPlan) =>
  p.worries.length + p.feelBetter.length + p.adults.length + p.safePlaces.length === 0;

const childLocalKey = (uid: string) => `childPlan:${uid}`;
const childRemoteRef = (uid: string) => doc(db, 'users', uid, 'safetyPlan', 'child');

function normalizeChild(data: Partial<ChildPlan> | null | undefined): ChildPlan {
  const base = emptyChildPlan();
  if (!data) return base;
  for (const k of ['worries', 'feelBetter', 'adults', 'safePlaces'] as const) {
    if (Array.isArray(data[k])) (base as any)[k] = data[k];
  }
  base.updatedAtMs = typeof data.updatedAtMs === 'number' ? data.updatedAtMs : 0;
  return base;
}

/** Läser först från telefonen, sedan från kontot om den versionen är nyare. */
export async function loadChildPlan(uid: string, onUpdate: (p: ChildPlan) => void) {
  let local: ChildPlan | null = null;
  try {
    const raw = await AsyncStorage.getItem(childLocalKey(uid));
    local = raw ? normalizeChild(JSON.parse(raw)) : null;
  } catch {}
  onUpdate(local ?? emptyChildPlan());
  try {
    const snap = await getDoc(childRemoteRef(uid));
    if (snap.exists()) {
      const remote = normalizeChild(snap.data() as Partial<ChildPlan>);
      if (remote.updatedAtMs > (local?.updatedAtMs ?? 0)) onUpdate(remote);
    }
  } catch {}
}

export async function saveChildPlan(uid: string, plan: ChildPlan): Promise<{ synced: boolean }> {
  const stamped = { ...plan, updatedAtMs: Date.now() };
  await AsyncStorage.setItem(childLocalKey(uid), JSON.stringify(stamped));
  try {
    await setDoc(childRemoteRef(uid), stamped);
    return { synced: true };
  } catch {
    return { synced: false };
  }
}

/** Gör om ett telefonnummer till något som går att ringa (siffror och +). */
export const dialable = (phone: string) => phone.replace(/[^\d+]/g, '');
