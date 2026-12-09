// Våld i nära relationer (REDO_PLAN.md modul 40) – alltid gratis och utan inloggning (ALWAYS_FREE).
//
// Underlag (kontrollerat 2026-12-05):
// - 1177, "Att bli utsatt för våld i nära relationer": våld handlar ofta om kontroll; fysiskt, psykiskt, sexuellt,
//   ekonomiskt och digitalt våld; växlingen mellan snäll och kontrollerande; det är aldrig ditt fel; socialtjänsten
//   har särskilt ansvar; kvinnojourer och brottsofferjourer; akutmottagning för att dokumentera skador; ring 112 vid fara.
// - Kvinnofridslinjen (kvinnofridslinjen.se): 116 016 dygnet runt, anonymt, ingen åldersgräns, även närstående.
//   Det går inte att sms:a. Sidan har "Lämna sidan" och råd om att dölja besöket.
// - Nationellt centrum för kvinnofrid (pressmeddelande januari 2026): Stödlinjen för män 020-80 80 80 och
//   Stödlinjen för transpersoner 020-55 00 00, alla NCK:s stödlinjer öppna dygnet runt.
// - Brottsofferjouren (brottsofferjouren.se): 116 006, vardagar 9–19, helger 9–12 och 13–16.
// - Välj att sluta 020-555 666 (Socialstyrelsen, 1177). BRIS 116 111.
// Säkerhetsplanens rubriker bygger på hur stödlinjer och kvinnojourer brukar beskriva en säkerhetsplan – skrivna med egna ord.
// GRANSKA: sakkunnig, både klinisk och juridisk (till exempel Kvinnofridslinjen/NCK eller en kvinnojour), innan publicering.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Helpline } from './support';

export const DV_PREFIX = 'dvPlan:';
export const dvKey = (uid?: string | null) => `${DV_PREFIX}${uid ?? 'guest'}`;
/** Valet "Dölj från startsidan" – sparas bara på telefonen, utan konto (som `appearance`). */
export const DV_HIDDEN_KEY = 'dvHidden';

export const DV_INTRO =
  'Våld i en nära relation handlar ofta om kontroll. Det kan vara slag, men också hot, kränkningar, att någon styr dina pengar eller läser din telefon. Det är aldrig ditt fel.';

export type DvSection = { title: string; items: string[] };

export const DV_SIGNS: DvSection[] = [
  {
    title: 'Fysiskt och sexuellt våld',
    items: ['Någon slår, knuffar, håller fast, stryper eller kastar saker mot dig.', 'Någon tvingar eller pressar dig till sex eller sexuella handlingar.'],
  },
  {
    title: 'Psykiskt våld',
    items: [
      'Någon hotar, hånar eller kallar dig saker – ensamma eller inför andra.',
      'Någon får dig att tro att det är du som tänker eller gör fel.',
      'Någon växlar mellan att vara snäll och omtänksam och att vara kritisk och kontrollerande.',
    ],
  },
  {
    title: 'Kontroll, pengar och isolering',
    items: [
      'Någon bestämmer vem du får träffa, vad du får ha på dig eller var du får vara.',
      'Någon tar dina pengar, dina kort eller hindrar dig från att arbeta.',
      'Du har slutat träffa vänner och familj för att slippa bråk.',
    ],
  },
  {
    title: 'Digitalt våld',
    items: ['Någon läser din telefon, kräver dina lösenord eller följer var du är.', 'Någon hotar att sprida bilder eller kränker dig i sociala medier.'],
  },
];

export const DV_FEELINGS = [
  'Det är vanligt att skämmas, att hoppas att det ska bli bättre eller att vara rädd för vad som händer om du berättar.',
  'Det kan vara svårt att lämna – till exempel om ni har barn, bor ihop eller har gemensam ekonomi. Det finns hjälp med allt det.',
  'Du kan prata med en stödlinje utan att säga vem du är, och utan att ha bestämt dig för något.',
];

/** Säkerhetsplanen – fritext, sparas bara på telefonen. */
export type DvPlanKey = 'safePlace' | 'people' | 'codeWord' | 'takeWith' | 'children' | 'other';
export type DvPlan = Record<DvPlanKey, string>;
export const EMPTY_DV_PLAN: DvPlan = { safePlace: '', people: '', codeWord: '', takeWith: '', children: '', other: '' };

export const DV_PLAN_FIELDS: { key: DvPlanKey; title: string; hint: string }[] = [
  { key: 'safePlace', title: 'Vart kan jag ta mig?', hint: 'En plats du kan gå till snabbt, dag och natt – en vän, släkting eller kvinnojour.' },
  { key: 'people', title: 'Vem kan jag ringa?', hint: 'Personer du litar på och som vet vad som pågår.' },
  { key: 'codeWord', title: 'Vårt kodord', hint: 'Ett ord eller sms som betyder "jag behöver hjälp – ring polisen".' },
  { key: 'takeWith', title: 'Det här tar jag med', hint: 'Legitimation, pass, bankkort, pengar, mediciner, laddare, nycklar och viktiga papper – gärna packat i förväg eller hos någon annan.' },
  { key: 'children', title: 'Barnen', hint: 'Vad barnen ska göra om något händer, och vem som kan hämta dem.' },
  { key: 'other', title: 'Övrigt', hint: 'Till exempel spara bilder av skador eller skriva ner datum. Spara det där ingen annan kommer åt det.' },
];

export const PLAN_PRIVACY =
  'Planen sparas bara på den här telefonen – aldrig i molnet. Den följer med om du exporterar din data i Inställningar. Om någon annan kan se din telefon: radera planen när du är klar, eller skriv den någon annanstans.';

export const DV_CHILDREN = [
  'Barn som ser eller hör våld hemma är också utsatta – även om de inte själva blir slagna.',
  'Berätta för barnet att det inte är dess fel, och att det är okej att prata om det.',
  'Barn och unga kan ringa BRIS på 116 111, chatta eller mejla – gratis och anonymt.',
  'Socialtjänsten har ett särskilt ansvar att ge stöd till barn och vuxna som utsätts för våld. Du kan själv kontakta dem.',
  'Är du orolig för ett barn i en annan familj kan du göra en orosanmälan till socialtjänsten.',
];

export const DV_HELP = [
  'Är du eller någon annan i fara just nu – ring 112.',
  'Har du skadats: sök vård på en akutmottagning. Där kan skadorna dokumenteras, vilket kan behövas senare.',
  'Socialtjänsten i din kommun kan ge samtalsstöd, praktisk hjälp, ekonomiskt stöd och skyddat boende.',
  'Kvinnojourer och brottsofferjourer ger råd och stöd, och ibland tillfälligt boende.',
  'Vill du anmäla men det är inte akut – ring polisen på 114 14.',
];

export const DV_LINES: Helpline[] = [
  { title: '112', text: 'Om du eller någon annan är i fara just nu', tel: '112' },
  { title: 'Kvinnofridslinjen', text: '116 016 · dygnet runt, anonymt. Alla åldrar, även närstående. Går inte att sms:a', tel: '116016', url: 'https://kvinnofridslinjen.se' },
  { title: 'Stödlinjen för män', text: '020-80 80 80 · för män utsatta för våld i nära relation eller sexuellt våld', tel: '020808080' },
  { title: 'Stödlinjen för transpersoner', text: '020-55 00 00 · för transpersoner utsatta för våld', tel: '020550000' },
  { title: 'Brottsofferjouren', text: '116 006 · stöd efter brott, även för anhöriga och vittnen', tel: '116006', url: 'https://www.brottsofferjouren.se' },
  { title: 'BRIS', text: '116 111 · för dig under 18 år', tel: '116111', url: 'https://www.bris.se' },
  { title: 'Polisen', text: '114 14 · anmäla när det inte är akut', tel: '11414' },
  { title: 'Välj att sluta', text: '020-555 666 · för dig som vill sluta med kontrollerande eller våldsamt beteende', tel: '020555666' },
];

const str = (v: unknown) => (typeof v === 'string' ? v : '');

export function normalizeDvPlan(raw: unknown): DvPlan {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out = { ...EMPTY_DV_PLAN };
  for (const f of DV_PLAN_FIELDS) out[f.key] = str(r[f.key]);
  return out;
}

export async function loadDvPlan(uid?: string | null): Promise<DvPlan> {
  try {
    const raw = await AsyncStorage.getItem(dvKey(uid));
    return raw ? normalizeDvPlan(JSON.parse(raw)) : EMPTY_DV_PLAN;
  } catch {
    return EMPTY_DV_PLAN;
  }
}

export async function saveDvPlan(uid: string | null | undefined, plan: DvPlan) {
  await AsyncStorage.setItem(dvKey(uid), JSON.stringify(normalizeDvPlan(plan)));
}

export async function deleteDvPlan(uid?: string | null) {
  await AsyncStorage.removeItem(dvKey(uid));
}

export async function loadDvHidden(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(DV_HIDDEN_KEY)) === '1';
  } catch {
    return false;
  }
}

export async function saveDvHidden(hidden: boolean) {
  if (hidden) await AsyncStorage.setItem(DV_HIDDEN_KEY, '1');
  else await AsyncStorage.removeItem(DV_HIDDEN_KEY);
}
