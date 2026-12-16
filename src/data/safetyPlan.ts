import AsyncStorage from '@react-native-async-storage/async-storage';

// Säkerhetsplan enligt Stanley & Browns modell (används i svensk psykiatri).
// Beslut 2026-12-16: säkerhetsplanen och barnets plan sparas bara på telefonen, aldrig i molnet –
// inte heller när konton kommer (dataskyddsprincip 2). Nycklar: `safetyPlan:{uid|guest}` och `childPlan:{uid|guest}`.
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

export const PLAN_PREFIX = 'safetyPlan:';
export const CHILD_PLAN_PREFIX = 'childPlan:';
export const planKey = (uid?: string | null) => `${PLAN_PREFIX}${uid ?? 'guest'}`;
export const childPlanKey = (uid?: string | null) => `${CHILD_PLAN_PREFIX}${uid ?? 'guest'}`;

/** Visas vid säkerhetsplanen i Krisstöd. */
export const SAFETY_PLAN_PRIVACY =
  'Planen sparas bara på den här telefonen – aldrig i molnet. Den följer med om du laddar ner din data i Inställningar. Du kan radera den när du vill.';

/** Visas vid barnets trygghetsplan. */
export const CHILD_PLAN_PRIVACY =
  'Planen finns bara i din telefon. Ingen annan kan läsa den om de inte har din telefon. Du kan radera den när du vill.';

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

/** Läser planen från telefonen. Returnerar null om ingen plan finns. */
export async function loadLocal(uid?: string | null): Promise<SafetyPlan | null> {
  try {
    const raw = await AsyncStorage.getItem(planKey(uid));
    return raw ? normalize(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

/** Sparar planen bara på telefonen. */
export async function savePlan(uid: string | null | undefined, plan: SafetyPlan): Promise<SafetyPlan> {
  const stamped = { ...plan, updatedAtMs: Date.now() };
  await AsyncStorage.setItem(planKey(uid), JSON.stringify(stamped));
  return stamped;
}

/** Raderar planen från telefonen. */
export async function deletePlan(uid?: string | null) {
  await AsyncStorage.removeItem(planKey(uid));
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

function normalizeChild(data: Partial<ChildPlan> | null | undefined): ChildPlan {
  const base = emptyChildPlan();
  if (!data) return base;
  for (const k of ['worries', 'feelBetter', 'adults', 'safePlaces'] as const) {
    if (Array.isArray(data[k])) (base as any)[k] = data[k];
  }
  base.updatedAtMs = typeof data.updatedAtMs === 'number' ? data.updatedAtMs : 0;
  return base;
}

/** Läser barnets plan från telefonen. Returnerar en tom plan om ingen finns. */
export async function loadChildPlan(uid?: string | null): Promise<ChildPlan> {
  try {
    const raw = await AsyncStorage.getItem(childPlanKey(uid));
    return raw ? normalizeChild(JSON.parse(raw)) : emptyChildPlan();
  } catch {
    return emptyChildPlan();
  }
}

/** Sparar barnets plan bara på telefonen. */
export async function saveChildPlan(uid: string | null | undefined, plan: ChildPlan): Promise<ChildPlan> {
  const stamped = { ...plan, updatedAtMs: Date.now() };
  await AsyncStorage.setItem(childPlanKey(uid), JSON.stringify(stamped));
  return stamped;
}

/** Raderar barnets plan från telefonen. */
export async function deleteChildPlan(uid?: string | null) {
  await AsyncStorage.removeItem(childPlanKey(uid));
}

/** Gör om ett telefonnummer till något som går att ringa (siffror och +). */
export const dialable = (phone: string) => phone.replace(/[^\d+]/g, '');
