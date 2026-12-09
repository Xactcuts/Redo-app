// Familjens krisplan – vad familjen gör om ni inte når varandra vid en kris, ett strömavbrott eller krig.
//
// Underlag (kontrollerat 2026-12-02):
// - MCF, "Om krisen eller kriget kommer" och "Grunder i hemberedskap" (mcf.se): bestäm en mötesplats där
//   familjen kan träffas om ni inte når varandra, ha telefonnummer på papper, och förvara viktiga papper
//   där du och familjen lätt hittar dem.
// - MCF, "Om du behöver utrymma": viktiga papper som försäkringsbrev, bankuppgifter, registreringsbevis,
//   lagfart, äktenskapsbevis och testamente.
// - Krisinformation.se, "Preppa solidariskt": listor på papper med allas telefonnummer.
// Planen sparas bara på telefonen (prefix familyPlan:) och kan delas som text.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const FAMILY_PREFIX = 'familyPlan:';
export const familyKey = (uid?: string | null) => `${FAMILY_PREFIX}${uid ?? 'guest'}`;

export type FamilyContact = { name: string; phone: string };
export type FamilyChild = { name: string; place: string; pickup: string; backup: string };

export type FamilyPlan = {
  meetNear: string;
  meetFar: string;
  contacts: FamilyContact[];
  children: FamilyChild[];
  papers: string;
  keys: string;
  pets: string;
  other: string;
};

export const EMPTY_PLAN: FamilyPlan = { meetNear: '', meetFar: '', contacts: [], children: [], papers: '', keys: '', pets: '', other: '' };

export const MAX_CONTACTS = 8;
export const MAX_CHILDREN = 6;

export const TEXT_FIELDS: { key: 'meetNear' | 'meetFar' | 'papers' | 'keys' | 'pets' | 'other'; title: string; hint: string; placeholder: string }[] = [
  {
    key: 'meetNear',
    title: '📍 Mötesplats nära hemmet',
    hint: 'Om ni inte kan vara hemma, till exempel vid brand. En plats alla hittar till.',
    placeholder: 't.ex. lekplatsen vid Björkvägen',
  },
  {
    key: 'meetFar',
    title: '🗺️ Mötesplats utanför området',
    hint: 'Om ni inte kan ta er hem eller området utryms. Skriv gärna vägbeskrivning.',
    placeholder: 't.ex. mormors hus, Storgatan 4 i Ludvika',
  },
  {
    key: 'papers',
    title: '📁 Viktiga papper finns här',
    hint: 'Försäkringsbrev, bankuppgifter, id-handlingar, registreringsbevis, lagfart, testamente och en papperslista med telefonnummer.',
    placeholder: 't.ex. den gröna pärmen i garderoben i sovrummet',
  },
  {
    key: 'keys',
    title: '🔑 Extranyckel finns hos',
    hint: 'Någon som kan låsa in, hämta saker eller ta hand om djur.',
    placeholder: 't.ex. grannen Karin på nr 12',
  },
  {
    key: 'pets',
    title: '🐾 Husdjur',
    hint: 'Vem tar hand om djuren om ni inte kan komma hem?',
    placeholder: 't.ex. katten Sigge – Karin har nyckel, maten står i skafferiet',
  },
  {
    key: 'other',
    title: '📝 Övrigt',
    hint: 'Mediciner, hjälpmedel, någon som behöver extra stöd, en granne att titta till.',
    placeholder: '',
  },
];

export const TIPS = [
  'Gå igenom planen tillsammans – även med barnen, på ett lugnt sätt.',
  'Skriv ut planen eller skriv av den på papper. Mobilen kan vara urladdad och näten nere.',
  'Bestäm vilken radiokanal ni lyssnar på. Vid en allvarlig händelse informerar Sveriges Radio P4.',
  'Uppdatera planen när något ändras, till exempel ny skola eller nytt telefonnummer.',
];

const str = (v: unknown) => (typeof v === 'string' ? v : '');

export function normalize(raw: unknown): FamilyPlan {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<FamilyPlan>;
  const contacts = Array.isArray(r.contacts)
    ? r.contacts.map((c) => ({ name: str(c?.name), phone: str(c?.phone) })).filter((c) => c.name.trim() || c.phone.trim()).slice(0, MAX_CONTACTS)
    : [];
  const children = Array.isArray(r.children)
    ? r.children
        .map((c) => ({ name: str(c?.name), place: str(c?.place), pickup: str(c?.pickup), backup: str(c?.backup) }))
        .filter((c) => c.name.trim())
        .slice(0, MAX_CHILDREN)
    : [];
  return {
    meetNear: str(r.meetNear),
    meetFar: str(r.meetFar),
    contacts,
    children,
    papers: str(r.papers),
    keys: str(r.keys),
    pets: str(r.pets),
    other: str(r.other),
  };
}

export const isEmpty = (p: FamilyPlan) => !p.contacts.length && !p.children.length && TEXT_FIELDS.every((f) => !p[f.key].trim());

/** Planen som text, för att dela via sms eller skriva ut. */
export function planToText(p: FamilyPlan) {
  const plain = (t: string) => t.replace(/^\S+\s/, ''); // ta bort emojin i rubriken
  const lines: string[] = ['FAMILJENS KRISPLAN', ''];
  const field = (key: (typeof TEXT_FIELDS)[number]['key']) => {
    const f = TEXT_FIELDS.find((x) => x.key === key)!;
    if (p[key].trim()) lines.push(`${plain(f.title)}: ${p[key].trim()}`);
  };
  field('meetNear');
  field('meetFar');
  if (p.children.length) {
    lines.push('', 'Barnen:');
    for (const c of p.children) {
      const parts = [c.place && `på ${c.place}`, c.pickup && `hämtas av ${c.pickup}`, c.backup && `annars ${c.backup}`].filter(Boolean);
      lines.push(`- ${c.name}${parts.length ? ` – ${parts.join(', ')}` : ''}`);
    }
  }
  if (p.contacts.length) {
    lines.push('', 'Telefonnummer:');
    for (const c of p.contacts) lines.push(`- ${[c.name, c.phone].filter(Boolean).join(': ')}`);
  }
  const rest = (['papers', 'keys', 'pets', 'other'] as const).filter((k) => p[k].trim());
  if (rest.length) lines.push('');
  rest.forEach(field);
  lines.push('', 'Vid fara för liv: ring 112. Lyssna på Sveriges Radio P4 vid en allvarlig händelse.');
  return lines.join('\n');
}

export async function loadPlan(uid?: string | null): Promise<FamilyPlan> {
  try {
    const raw = await AsyncStorage.getItem(familyKey(uid));
    return raw ? normalize(JSON.parse(raw)) : EMPTY_PLAN;
  } catch {
    return EMPTY_PLAN;
  }
}

export async function savePlan(uid: string | null | undefined, plan: FamilyPlan) {
  await AsyncStorage.setItem(familyKey(uid), JSON.stringify(normalize(plan)));
}
