// Rapportera det som avviker – Drönarobservation (del 1 och del 2 med flygväg på karta).
//
// Användaren fyller i vad hen såg, och appen gör en färdig rapport enligt de sju S:en (Stund, Ställe,
// Styrka, Slag, Symbol, Sysselsättning, Sagesman). APPEN SKICKAR ALDRIG NÅGOT SJÄLV: texten kopieras,
// delas eller läggs i sms-appen, och användaren trycker alltid själv på Skicka eller Ring.
// Efter skickat kan rapporten sparas i en lokal logg (prefix droneLog:, finns i LOCAL_PREFIXES) eller
// raderas. Loggen innehåller positionen – den finns bara på telefonen.
//
// Del 2 (2026-12-13): användaren kan trycka ut flygvägen på en karta (`path`). Punkterna står i rapporten
// under FLYGVÄG, och en kartbild kan följa med som bilaga när rapporten mejlas eller delas. Kartbilden
// ligger bara tillfälligt i appens cache och sparas aldrig i loggen.
// Att göra (Enterprise, fas 4): sparade mottagare som "Skicka till vaktcentralen".
import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatDecimal, formatPositionNote, formatSweref, mapLink, type Position } from '../utils/location';

// ---- Adresser och nummer -------------------------------------------------------------------------

// LFV:s drönarkarta (var man får flyga, restriktionsområden). Kontrollerat mot källan 2026-12-11.
export const LFV_DRONE_MAP_URL = 'https://dronechart.lfv.se';
// Polisens sida för att tipsa via webben. Kontrollerat mot källan 2026-12-11.
// GRANSKA (Polisen): är tipsformuläret rätt kanal för drönarobservationer?
export const POLICE_TIP_URL = 'https://polisen.se/om-polisen/kontakt/tipsa-polisen/tipsa-polisen-via-webben/';
// GRANSKA (Polisen): 114 14 när det inte är akut, 112 vid akut fara.
export const POLICE_NON_URGENT = '114 14';
// Raden under knappen Ring 114 14.
export const POLICE_NON_URGENT_HINT = 'Du kan ringa 114 14 och tipsa, även från dolt nummer.';
export const EMERGENCY = '112';

// ---- Texter --------------------------------------------------------------------------------------

// GRANSKA (Försvarsmakten, LFV): påminnelsen om vad som ofta misstas för drönare.
export const CHECK_FIRST = {
  title: 'Kontroll först',
  text: 'Var det verkligen en drönare? Flygplan, helikoptrar och satelliter misstas ofta för drönare. Flygplan har fasta lanternor och följer raka linjer, och satelliter är jämnt lysande punkter som rör sig långsamt över himlen. Kolla också LFV:s drönarkarta – där syns var man får flyga.',
  link: 'Öppna LFV:s drönarkarta',
};

// GRANSKA (Försvarsmakten, Polisen): skyddslagen – fotograferingsförbud vid skyddsobjekt.
export const PROTECTED_WARNING = {
  title: 'Fotografera inte skyddsobjekt.',
  text: 'Beskriv drönaren – inte anläggningen. Det är förbjudet att fotografera många militära och samhällsviktiga anläggningar.',
};

// GRANSKA (Polisen): texten som visas när rapporten har kopierats inför Polisens tipssida.
export const COPIED_FOR_POLICE = 'Rapporten är kopierad – klistra in den';

/** Sagesman (den som rapporterar) – fylls i av användaren själv. Appen fyller aldrig i något om personen. */
export const SAGESMAN_PLACEHOLDER = '[ditt namn och telefonnummer]';

// ---- Val -----------------------------------------------------------------------------------------

export type DroneType = 'quadkopter' | 'hexakopter' | 'oktokopter' | 'fastvinge' | 'flygande-vinge' | 'vtol' | 'helikopter' | 'ballong' | 'okant';
export type DroneSize = 'smafagel' | 'mas' | 'bil' | 'okand';
export type DroneLights = 'rott-gront' | 'fast-vitt' | 'blinkande-vitt' | 'inga';

type Option<T extends string> = { id: T; label: string; sub: string };

export const DRONE_TYPES: Option<DroneType>[] = [
  { id: 'quadkopter', label: 'Quadkopter', sub: '4 rotorer' },
  { id: 'hexakopter', label: 'Hexakopter', sub: '6 rotorer' },
  { id: 'oktokopter', label: 'Oktokopter', sub: '8 rotorer' },
  { id: 'fastvinge', label: 'Fastvinge', sub: 'Som ett modellflygplan' },
  { id: 'flygande-vinge', label: 'Flygande vinge', sub: 'Deltaform, ingen stjärt' },
  { id: 'vtol', label: 'VTOL-hybrid', sub: 'Vingar och rotorer' },
  { id: 'helikopter', label: 'Helikopterdrönare', sub: 'En stor rotor' },
  { id: 'ballong', label: 'Ballong', sub: 'Svävar, driver med vinden' },
  { id: 'okant', label: 'Okänt', sub: 'Vet inte / annat' },
];

export const DRONE_SIZES: Option<DroneSize>[] = [
  { id: 'smafagel', label: 'Småfågel', sub: 'Under ca 30 cm' },
  { id: 'mas', label: 'Mås / kråka', sub: 'Ca 0,5–1,5 m' },
  { id: 'bil', label: 'Personbil', sub: 'Ca 4 m eller större' },
  { id: 'okand', label: 'Svårt att säga', sub: 'För långt bort / mörkt' },
];

export const DRONE_LIGHTS: Option<DroneLights>[] = [
  { id: 'rott-gront', label: 'Blinkande rött/grönt', sub: 'Som ett flygplan' },
  { id: 'fast-vitt', label: 'Fast vitt sken', sub: 'Lyser hela tiden' },
  { id: 'blinkande-vitt', label: 'Blinkande vitt', sub: 'Starka blixtar' },
  { id: 'inga', label: 'Inga lampor', sub: 'Släckt / mörk' },
];

export const DURATIONS = ['Under 1 minut', '1–5 minuter', '5–15 minuter', 'Över 15 minuter'] as const;
// 120 m är den högsta tillåtna höjden för de flesta drönare (öppen kategori).
export const HEIGHTS = ['Under 50 m', 'Ca 50–120 m', 'Över 120 m', 'Vet inte'] as const;
export const DIRECTIONS = ['norr', 'nordost', 'öster', 'sydost', 'söder', 'sydväst', 'väster', 'nordväst'] as const;
export const SOUNDS = ['Surrande', 'Motorljud', 'Inget ljud', 'Hörde inte'] as const;
export const BEHAVIOURS = ['Svävade', 'Följde en väg', 'Cirklade över en anläggning'] as const;

export type DroneReportInput = {
  type?: DroneType;
  size?: DroneSize;
  lights?: DroneLights;
  duration?: (typeof DURATIONS)[number];
  height?: (typeof HEIGHTS)[number];
  direction?: (typeof DIRECTIONS)[number];
  count: number;
  sound?: (typeof SOUNDS)[number];
  behaviours: (typeof BEHAVIOURS)[number][];
  seen: string;
  /** Flygvägen i den ordning användaren tryckte ut punkterna. */
  path?: PathPoint[];
};

export type PathPoint = { latitude: number; longitude: number };
/** Fler punkter än så blir svåra att läsa i rapporten. */
export const MAX_PATH_POINTS = 12;
export const REPORT_EMAIL_SUBJECT = 'Drönarobservation';

export const EMPTY_INPUT: DroneReportInput = { count: 1, behaviours: [], seen: '', path: [] };

/** Raderna under FLYGVÄG: en per punkt, i båda koordinatsystemen. */
export function pathLines(path: PathPoint[] | undefined) {
  return (path ?? []).map(
    (p, i) => `${i + 1}. WGS 84: ${formatDecimal(p.latitude, p.longitude)} · SWEREF 99 TM: ${formatSweref(p.latitude, p.longitude)}`,
  );
}

/** Flygvägen som GeoJSON för kartan: en linje (minst två punkter) och de numrerade punkterna. */
export function pathGeoJson(path: PathPoint[]) {
  const coords = path.map((p) => [p.longitude, p.latitude]);
  const features: object[] = path.map((p, i) => ({
    type: 'Feature',
    properties: { n: `${i + 1}` },
    geometry: { type: 'Point', coordinates: [p.longitude, p.latitude] },
  }));
  if (coords.length > 1) features.unshift({ type: 'Feature', properties: { line: true }, geometry: { type: 'LineString', coordinates: coords } });
  return { type: 'FeatureCollection', features } as GeoJSON.FeatureCollection;
}

// ---- Rapporten -----------------------------------------------------------------------------------

const MONTHS = ['jan', 'feb', 'mars', 'apr', 'maj', 'juni', 'juli', 'aug', 'sep', 'okt', 'nov', 'dec'];
const two = (n: number) => String(n).padStart(2, '0');

/** "11 dec 2026" */
export const formatDate = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
/** "21:44" */
export const formatTime = (d: Date) => `${two(d.getHours())}:${two(d.getMinutes())}`;

const label = <T extends string>(list: Option<T>[], id?: T) => list.find((o) => o.id === id);
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Ställe: WGS 84 och SWEREF 99 TM, noggrannhet och kartlänk – eller en uppmaning att beskriva platsen. */
export function placeLines(position: Position | null) {
  if (!position) return ['Position saknas – beskriv platsen så noga du kan.'];
  const { latitude: lat, longitude: lon } = position;
  return [
    `WGS 84: ${formatDecimal(lat, lon)} (${formatPositionNote(position)})`,
    `SWEREF 99 TM: ${formatSweref(lat, lon)}`,
    `Karta: ${mapLink(lat, lon)}`,
  ];
}

/**
 * Den färdiga rapporten enligt de sju S:en. Ren funktion: samma indata ger samma text.
 * `at` är när observationen gjordes (fylls i automatiskt när rapporten påbörjas).
 */
export function buildDroneReport(input: DroneReportInput, position: Position | null, at: Date) {
  const type = label(DRONE_TYPES, input.type);
  const size = label(DRONE_SIZES, input.size);
  const lights = label(DRONE_LIGHTS, input.lights);
  const count = Math.max(1, input.count);

  const slag = [
    type ? type.label : 'Okänd typ',
    size ? `storlek som ${lower(size.label)} (${lower(size.sub)})` : undefined,
    input.sound ? `ljud: ${lower(input.sound)}` : undefined,
  ].filter(Boolean);

  const activity = [
    input.behaviours.length ? input.behaviours.map((b, i) => (i === 0 ? b : lower(b))).join(', ') : undefined,
    input.direction ? `Flög mot ${input.direction}` : undefined,
    input.height ? `Höjd: ${lower(input.height)}` : undefined,
  ].filter(Boolean);

  const lines = [
    'DRÖNAROBSERVATION',
    '',
    `STUND: ${formatDate(at)} kl. ${formatTime(at)}${input.duration ? `, syntes i ${lower(input.duration)}` : ''}`,
    'STÄLLE:',
    ...placeLines(position).map((l) => `  ${l}`),
    ...(input.path?.length
      ? [`FLYGVÄG (${input.path.length} ${input.path.length === 1 ? 'punkt' : 'punkter i ordning'}):`, ...pathLines(input.path).map((l) => `  ${l}`)]
      : []),
    `STYRKA: ${count} drönare`,
    `SLAG: ${slag.join(', ')}`,
    `SYMBOL: ${lights ? lights.label : 'Lampor ej angivna'}`,
    `SYSSELSÄTTNING: ${activity.length ? activity.join('. ') : 'Ej angivet'}`,
    `SAGESMAN: ${SAGESMAN_PLACEHOLDER}`,
  ];
  const seen = input.seen.trim();
  if (seen) lines.push('', `VAD JAG SÅG: ${seen}`);
  lines.push('', '/Skickat från REDO');
  return lines.join('\n');
}

// ---- Lokal logg ----------------------------------------------------------------------------------

/** Prefixet finns i LOCAL_PREFIXES, så att loggen följer med vid export och radering. */
export const DRONE_LOG_PREFIX = 'droneLog:';
export const droneLogKey = (uid?: string | null) => `${DRONE_LOG_PREFIX}${uid ?? 'guest'}`;
export const DRONE_LOG_MAX = 50;

export type DroneLogEntry = { id: string; savedAt: number; text: string };

export async function loadDroneLog(uid?: string | null): Promise<DroneLogEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(droneLogKey(uid));
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** Sparar rapporten först i loggen. Högst DRONE_LOG_MAX rapporter – de äldsta tas bort. */
export async function saveToDroneLog(uid: string | null | undefined, text: string, now = Date.now()) {
  const list = await loadDroneLog(uid);
  const entry: DroneLogEntry = { id: `${now}-${Math.random().toString(36).slice(2, 8)}`, savedAt: now, text };
  const next = [entry, ...list].slice(0, DRONE_LOG_MAX);
  await AsyncStorage.setItem(droneLogKey(uid), JSON.stringify(next));
  return next;
}

export async function deleteFromDroneLog(uid: string | null | undefined, id: string) {
  const next = (await loadDroneLog(uid)).filter((e) => e.id !== id);
  if (next.length) await AsyncStorage.setItem(droneLogKey(uid), JSON.stringify(next));
  else await AsyncStorage.removeItem(droneLogKey(uid));
  return next;
}
