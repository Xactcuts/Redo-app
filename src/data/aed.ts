// Hjärtstartare från OpenStreetMap (ODbL) via Overpass API.
// UNDER UPPBYGGNAD: OpenStreetMap saknar många hjärtstartare som finns i Sveriges
// hjärtstartarregister. Byt källa när ni har fått API-nyckel och villkor från registret.
import { compassDirection, distanceMeters } from '../utils/location';

export const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
export const AED_SEARCH_RADII = [2000, 10000]; // meter – söker brett om inget finns nära
export const AED_MAX_RESULTS = 10;

export type Aed = {
  id: string;
  lat: number;
  lon: number;
  name: string;
  where?: string;
  hours?: string;
  indoor: boolean;
  distance: number;
  direction: string;
};

export type OsmElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

/** Avrundar till ca 100 m, så att den exakta positionen inte lämnar telefonen. */
export const coarse = (v: number) => Math.round(v * 1000) / 1000;

export function buildQuery(lat: number, lon: number, radius: number) {
  return `[out:json][timeout:15];nwr["emergency"="defibrillator"](around:${radius},${coarse(lat)},${coarse(lon)});out center tags;`;
}

function hoursText(raw?: string) {
  if (!raw) return undefined;
  if (raw.trim() === '24/7') return 'Dygnet runt';
  return raw;
}

/** Gör om svaret från Overpass till en sorterad lista. Privata hjärtstartare tas bort. */
export function parseAeds(elements: OsmElement[], lat: number, lon: number): Aed[] {
  return elements
    .map((e) => {
      const p = e.lat !== undefined && e.lon !== undefined ? { lat: e.lat, lon: e.lon } : e.center;
      if (!p) return null;
      const t = e.tags ?? {};
      if (['private', 'no'].includes(t.access)) return null;
      const aed: Aed = {
        id: `${e.type}/${e.id}`,
        lat: p.lat,
        lon: p.lon,
        name: t.name || t.operator || 'Hjärtstartare',
        where: t['defibrillator:location:sv'] || t['defibrillator:location'] || t.description || undefined,
        hours: hoursText(t.opening_hours),
        indoor: t.indoor === 'yes',
        distance: distanceMeters(lat, lon, p.lat, p.lon),
        direction: compassDirection(lat, lon, p.lat, p.lon),
      };
      return aed;
    })
    .filter((a): a is Aed => a !== null)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, AED_MAX_RESULTS);
}

/** Overpass är gratis och ibland överbelastad (502/504) – då försöker vi en gång till. */
async function search(lat: number, lon: number, radius: number): Promise<OsmElement[]> {
  try {
    return await searchOnce(lat, lon, radius);
  } catch {
    return searchOnce(lat, lon, radius);
  }
}

async function searchOnce(lat: number, lon: number, radius: number): Promise<OsmElement[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'REDO/1.0 (+https://getredo.app; kontakt@getredo.app)' },
      body: `data=${encodeURIComponent(buildQuery(lat, lon, radius))}`,
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Overpass ${res.status}`);
    const json = (await res.json()) as { elements?: OsmElement[] };
    return json.elements ?? [];
  } finally {
    clearTimeout(timer);
  }
}

/** Hittar närmaste offentliga hjärtstartare. Kastar fel om sökningen inte går att göra. */
export async function findNearbyAeds(lat: number, lon: number): Promise<{ aeds: Aed[]; radius: number }> {
  let radius = AED_SEARCH_RADII[0];
  for (radius of AED_SEARCH_RADII) {
    const aeds = parseAeds(await search(lat, lon, radius), lat, lon);
    if (aeds.length > 0) return { aeds, radius };
  }
  return { aeds: [], radius };
}
