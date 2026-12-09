// Vatten i kris – hitta vatten vid en störning i dricksvattenförsörjningen.
//
// Underlag (kontrollerat 2026-12-09):
// - Platserna i vattenplatser.json kommer från respektive kommuns webbplats (kallaUrl per plats).
//   Nödvattenstationer är planerade platser och används bara när kommunen har aktiverat nödvatten.
// - Kommunlistan (kommuner.json) är SCB:s "Län och kommuner 2026 i kodnummerordning".
// - Rådet om 3–5 liter per person och dygn: Krisinformation.se och MCF (samma som Hemberedskap).
// - 113 13 är numret för information om allvarliga händelser (Krisinformation.se).
// GRANSKA: öppna varje kallaUrl före publicering och kontrollera att platserna stämmer.
//          Munkfors lista är från 2017. Nya platser: se CLAUDE.md, "Vatten i kris".
//
// Appen hämtar ingenting från nätet för att visa platserna – allt följer med appen.
// Positionen används bara i minnet för att räkna avstånd och sparas aldrig.

import { Platform } from 'react-native';
import RAW_SITES from './vattenplatser.json';
import RAW_KOMMUNER from './kommuner.json';
import { distanceMeters } from '../utils/location';

export type WaterType = 'tappstalle' | 'vattenkiosk' | 'nodvattenstation' | 'trygghetspunkt';

export type WaterSite = {
  id: string;
  kommun: string;
  namn: string;
  adress: string;
  ort: string;
  typ: WaterType;
  /** null = okänt. */
  dricksvatten: boolean | null;
  kostnad: string;
  trygghetspunkt: boolean;
  kallaUrl: string;
  /** Datum då uppgiften kontrollerades, ÅÅÅÅ-MM-DD. */
  kontrollerad: string;
  anmarkning: string;
  lat: number | null;
  lng: number | null;
};

export type Kommun = { kod: string; namn: string; webbplats: string | null };

export type LatLng = { latitude: number; longitude: number };

export const WATER_SITES: WaterSite[] = RAW_SITES.platser as WaterSite[];
export const WATER_DATA_DATE: string = RAW_SITES.uppdaterad;
export const KOMMUNER: Kommun[] = RAW_KOMMUNER.kommuner as Kommun[];

/** Lokal lagring: vald kommun (`waterCrisis:{uid|guest}`). Positionen sparas aldrig. */
export const STORAGE_PREFIX = 'waterCrisis:';

// ---- Texter --------------------------------------------------------------------------------------

export const WATER_ADVICE =
  'Ha egna rena dunkar hemma. Räkna med 3–5 liter per person och dygn. Följ alltid kommunens och krisinformation.se:s besked.';

export const PLANNED_WARNING =
  'Planerad plats. Används bara när kommunen har aktiverat nödvatten. Kontrollera alltid kommunens besked.';

export const TECHNICAL_WATER_WARNING = 'Tekniskt vatten – inte dricksvatten.';

export const POSITION_EXPLANATION =
  'Appen använder din position bara för att räkna ut vilka platser som ligger närmast. Positionen sparas inte och skickas ingenstans.';

export const NO_MAP_OFFLINE = 'Kartan kräver uppkoppling. Listan fungerar utan nät.';

export const KRISINFO = { title: 'Krisinformation.se', url: 'https://www.krisinformation.se' };

/** 113 13 – information om allvarliga händelser. */
export const INFO_LINE = { title: '113 13', tel: '11313' };

export const TYPE_LABEL: Record<WaterType, string> = {
  tappstalle: 'Tappställe',
  vattenkiosk: 'Vattenkiosk',
  nodvattenstation: 'Nödvattenstation',
  trygghetspunkt: 'Trygghetspunkt',
};

/** Bokstaven i kartmarkören, så att typerna inte bara skiljs åt med färg. */
export const TYPE_LETTER: Record<WaterType, string> = {
  tappstalle: 'T',
  vattenkiosk: 'K',
  nodvattenstation: 'N',
  trygghetspunkt: 'P',
};

export const TYPE_HINT: Record<WaterType, string> = {
  tappstalle: 'Dricksvatten i vardagen',
  vattenkiosk: 'Ofta tekniskt vatten – kontrollera',
  nodvattenstation: 'Planerad – bara när nödvatten är aktiverat',
  trygghetspunkt: 'Plats för information och hjälp vid kris',
};

export const TYPES: WaterType[] = ['tappstalle', 'vattenkiosk', 'nodvattenstation', 'trygghetspunkt'];

export function drinkLabel(v: boolean | null): 'ja' | 'nej' | 'okänt' {
  if (v === true) return 'ja';
  if (v === false) return 'nej';
  return 'okänt';
}

/** Röd ruta: vattenkiosk som uttryckligen inte ger dricksvatten. */
export const isTechnicalWater = (s: WaterSite) => s.typ === 'vattenkiosk' && s.dricksvatten === false;

export const hasCoords = (s: WaterSite): s is WaterSite & { lat: number; lng: number } =>
  typeof s.lat === 'number' && typeof s.lng === 'number';

// ---- Kommuner ------------------------------------------------------------------------------------

const norm = (s: string) => s.toLocaleLowerCase('sv-SE').trim();

export const findKommun = (namn: string | null | undefined, list: Kommun[] = KOMMUNER) =>
  namn ? list.find((k) => norm(k.namn) === norm(namn)) : undefined;

/** Kommuner som matchar sökningen – de som börjar med texten först, sedan övriga, i bokstavsordning. */
export function searchKommuner(query: string, list: Kommun[] = KOMMUNER): Kommun[] {
  const q = norm(query);
  const sorted = [...list].sort((a, b) => a.namn.localeCompare(b.namn, 'sv'));
  if (!q) return sorted;
  const starts = sorted.filter((k) => norm(k.namn).startsWith(q));
  const contains = sorted.filter((k) => !norm(k.namn).startsWith(q) && norm(k.namn).includes(q));
  return [...starts, ...contains];
}

/** Antal platser per kommun, för att visa i väljaren. */
export function siteCountByKommun(sites: WaterSite[] = WATER_SITES): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of sites) out[s.kommun] = (out[s.kommun] ?? 0) + 1;
  return out;
}

export const sitesForKommun = (kommun: string | null | undefined, sites: WaterSite[] = WATER_SITES) =>
  kommun ? sites.filter((s) => norm(s.kommun) === norm(kommun)) : sites;

// ---- Avstånd och sortering ----------------------------------------------------------------------

export type SiteWithDistance = { site: WaterSite; distance: number | null };

/** Avstånd i meter från positionen, eller null om platsen saknar koordinater eller positionen saknas. */
export function siteDistance(site: WaterSite, from?: LatLng | null): number | null {
  if (!from || !hasCoords(site)) return null;
  return distanceMeters(from.latitude, from.longitude, site.lat, site.lng);
}

const byName = (a: WaterSite, b: WaterSite) =>
  a.namn.localeCompare(b.namn, 'sv') || a.ort.localeCompare(b.ort, 'sv') || a.id.localeCompare(b.id);

/**
 * Med position: närmast först, och platser utan koordinater sist (i bokstavsordning).
 * Utan position: i bokstavsordning efter namn.
 */
export function sortSites(sites: WaterSite[], from?: LatLng | null): SiteWithDistance[] {
  const rows = sites.map((site) => ({ site, distance: siteDistance(site, from) }));
  return rows.sort((a, b) => {
    if (a.distance !== null && b.distance !== null) return a.distance - b.distance || byName(a.site, b.site);
    if (a.distance !== null) return -1;
    if (b.distance !== null) return 1;
    return byName(a.site, b.site);
  });
}

// ---- Vägbeskrivning -----------------------------------------------------------------------------

/** Söktext när koordinater saknas: adress och ort, eller namn och ort om adressen saknas. */
export function siteQuery(s: WaterSite) {
  const first = s.adress?.trim() || s.namn.trim();
  return [first, s.ort?.trim()].filter(Boolean).join(', ');
}

/**
 * Vägbeskrivning i telefonens kartapp: Google Maps på Android, Apple Kartor på iOS.
 * Koordinater om de finns, annars söktext. Inget färdsätt väljs – man kan behöva bil för dunkarna.
 */
export function waterDirectionsUrl(s: WaterSite, os: string = Platform.OS) {
  const dest = hasCoords(s) ? `${s.lat},${s.lng}` : encodeURIComponent(siteQuery(s));
  return os === 'ios'
    ? `https://maps.apple.com/?daddr=${dest}`
    : `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
}

// ---- Karta --------------------------------------------------------------------------------------

export type Bounds = [west: number, south: number, east: number, north: number];

/** Rutan runt platserna med koordinater (och positionen), eller null om ingen har koordinater. */
export function boundsFor(sites: WaterSite[], from?: LatLng | null): Bounds | null {
  const pts: [number, number][] = sites.filter(hasCoords).map((s) => [s.lng as number, s.lat as number]);
  if (from) pts.push([from.longitude, from.latitude]);
  if (pts.length === 0) return null;
  const lngs = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
}
