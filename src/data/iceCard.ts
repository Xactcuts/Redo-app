// Nödkort (ICE – In Case of Emergency): uppgifter som räddningspersonal kan behöva.
//
// Kortet innehåller hälsodata och sparas därför BARA på telefonen (AsyncStorage, prefix iceCard:),
// aldrig i Firestore. Det följer med "Rensa data på telefonen" via LOCAL_PREFIXES.
// Inga medicinska råd ges här. Tipset om telefonens egen nödinformation bygger på de inbyggda
// funktionerna i Android ("Nödinformation" / "Medicinsk information") och iPhone ("Medicinskt ID"),
// som kan visas från låsskärmen – det kan appen inte göra.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const ICE_PREFIX = 'iceCard:';
export const iceKey = (uid?: string | null) => `${ICE_PREFIX}${uid ?? 'guest'}`;

export type IceContact = { name: string; relation: string; phone: string };

export type IceCard = {
  name: string;
  birthYear: string;
  bloodType: string;
  allergies: string;
  medications: string;
  conditions: string;
  other: string;
  contacts: IceContact[];
};

export const EMPTY_CARD: IceCard = {
  name: '',
  birthYear: '',
  bloodType: '',
  allergies: '',
  medications: '',
  conditions: '',
  other: '',
  contacts: [],
};

export const MAX_CONTACTS = 3;

export const BLOOD_TYPES = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−', 'Vet inte'];

/** Fälten i den ordning de visas – i redigeringen och för räddningspersonal. */
export const FIELDS: { key: Exclude<keyof IceCard, 'contacts' | 'bloodType'>; label: string; placeholder: string; multiline?: boolean }[] = [
  { key: 'name', label: 'Namn', placeholder: 'För- och efternamn' },
  { key: 'birthYear', label: 'Födelseår', placeholder: 't.ex. 1985' },
  { key: 'allergies', label: 'Allergier', placeholder: 't.ex. penicillin, nötter, getingstick', multiline: true },
  { key: 'medications', label: 'Läkemedel', placeholder: 't.ex. blodförtunnande, insulin', multiline: true },
  { key: 'conditions', label: 'Sjukdomar och tillstånd', placeholder: 't.ex. diabetes, epilepsi, astma, pacemaker', multiline: true },
  { key: 'other', label: 'Övrigt', placeholder: 't.ex. gravid, hörselnedsättning, talar engelska', multiline: true },
];

export const PHONE_TIPS = [
  'Lägg också in uppgifterna i telefonens egen nödinformation – den kan visas från låsskärmen utan kod, vilket appen inte kan.',
  'Android: Inställningar → Säkerhet och nödsituationer → Medicinsk information (namnet varierar mellan tillverkare).',
  'iPhone: appen Hälsa → din profilbild → Medicinskt ID → slå på "Visa när låst".',
];

export const isEmpty = (c: IceCard) =>
  !c.contacts.length && FIELDS.every((f) => !c[f.key].trim()) && !c.bloodType;

/** Rensar bort tomma rader och okända fält, så att gammal eller trasig data inte kraschar skärmen. */
export function normalize(raw: unknown): IceCard {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<IceCard>;
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  const contacts = Array.isArray(r.contacts)
    ? r.contacts
        .map((c) => ({ name: str(c?.name), relation: str(c?.relation), phone: str(c?.phone) }))
        .filter((c) => c.name.trim() || c.phone.trim())
        .slice(0, MAX_CONTACTS)
    : [];
  return {
    name: str(r.name),
    birthYear: str(r.birthYear),
    bloodType: str(r.bloodType),
    allergies: str(r.allergies),
    medications: str(r.medications),
    conditions: str(r.conditions),
    other: str(r.other),
    contacts,
  };
}

export async function loadCard(uid?: string | null): Promise<IceCard> {
  try {
    const raw = await AsyncStorage.getItem(iceKey(uid));
    return raw ? normalize(JSON.parse(raw)) : EMPTY_CARD;
  } catch {
    return EMPTY_CARD;
  }
}

export async function saveCard(uid: string | null | undefined, card: IceCard) {
  await AsyncStorage.setItem(iceKey(uid), JSON.stringify(normalize(card)));
}

export async function deleteCard(uid?: string | null) {
  await AsyncStorage.removeItem(iceKey(uid));
}
