// Fjällkartan (prototyp) – karta med din position, som också fungerar utan täckning.
//
// Kartan: OpenFreeMap (vektorrutor från OpenStreetMap, schemat OpenMapTiles), stil "liberty".
// Villkor (openfreemap.org/tos, 24 nov 2026): gratis, även kommersiellt. Nedladdning för
// användning utan täckning är tillåten om varje nedladdning startas av användaren och är
// högst 3 000 rutor och 50 MB, med högst 4 parallella anrop och ett eget User-Agent.
// De två sista sätts i MainApplication.kt (TrailMapHttp).
// Terrängskuggning: Mapzen Terrain Tiles (AWS Open Data, terrarium-kodning).
// Stugor, rastskydd och hjälptelefoner: OpenStreetMap, hämtade i förväg och sparade i
// fjallPois.json (scripts/update-fjall-pois.js). De följer med appen och syns därför utan
// täckning, och appen behöver inte berätta för någon tjänst vilket område användaren tittar på.
import FJALL_POIS from './fjallPois.json';

export type Bounds = [west: number, south: number, east: number, north: number];

export const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
export const DEM_TILES = ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'];
export const ATTRIBUTION = 'Karta: OpenFreeMap © OpenMapTiles · Data © OpenStreetMaps bidragsgivare · Terräng: Mapzen Terrain Tiles';

/** Startvy: Jämtlandsfjällen. */
export const START_CENTER: [number, number] = [12.6, 63.2];

export const PACK_MIN_ZOOM = 8;
// Vektorrutorna är 512 pixlar: kartnivå 15 använder rutor på nivå 14, de mest detaljerade som finns.
export const PACK_MAX_ZOOM = 15;
export const MAX_PACK_TILES = 3000;
export const MAX_PACK_BYTES = 50 * 1024 * 1024;

// ---- Antal kartrutor -------------------------------------------------------------------------

const lonToX = (lon: number, z: number) => Math.floor(((lon + 180) / 360) * 2 ** z);
const latToY = (lat: number, z: number) => {
  const r = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z);
};

/**
 * Hur många kartrutor ett område behöver. Rutorna är 512 pixlar, så kartnivå z
 * hämtar rutor på nivå z − 1.
 */
export function tileCount([w, s, e, n]: Bounds, minZoom = PACK_MIN_ZOOM, maxZoom = PACK_MAX_ZOOM) {
  let total = 0;
  for (let z = Math.max(0, minZoom - 1); z <= maxZoom - 1; z++) {
    const cols = lonToX(e, z) - lonToX(w, z) + 1;
    const rows = latToY(s, z) - latToY(n, z) + 1;
    total += cols * rows;
  }
  return total;
}

/** Ungefärlig storlek på området i kilometer (bredd × höjd). */
export function areaSizeKm([w, s, e, n]: Bounds) {
  const midLat = ((s + n) / 2) * (Math.PI / 180);
  return { width: (e - w) * 111.32 * Math.cos(midLat), height: (n - s) * 110.57 };
}

export function formatMb(bytes: number) {
  const mb = bytes / (1024 * 1024);
  return `${mb < 10 ? mb.toFixed(1).replace('.', ',') : Math.round(mb)} MB`;
}

// ---- Stugor, rastskydd och hjälptelefoner -------------------------------------------------------

export type PoiKind = 'hut' | 'shelter' | 'phone';
export type Poi = { id: string; kind: PoiKind; name?: string; lat: number; lon: number };

export const POI_LABELS: Record<PoiKind, string> = { hut: 'Stuga', shelter: 'Rastskydd', phone: 'Hjälptelefon' };
export const POI_COLORS: Record<PoiKind, string> = { hut: '#C0392B', shelter: '#E08A00', phone: '#1F5FA8' };

type PoiRow = [id: string, kind: PoiKind, lat: number, lon: number, name: string];

/** Punkterna som följer med appen. */
export const POI_DATA_DATE: string = FJALL_POIS.fetched;

export function bundledPois(rows: PoiRow[] = FJALL_POIS.pois as PoiRow[]): Poi[] {
  return rows.map(([id, kind, lat, lon, name]) => ({ id, kind, lat, lon, name: name || undefined }));
}

export function poisToGeoJSON(pois: Poi[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: pois.map((p) => ({
      type: 'Feature',
      id: p.id,
      properties: { kind: p.kind, name: p.name ?? POI_LABELS[p.kind] },
      geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
    })),
  };
}

// ---- Riktning ---------------------------------------------------------------------------------------

const DIRS = ['N', 'NO', 'O', 'SO', 'S', 'SV', 'V', 'NV'];

/** "NO 45°" – bara när man rör sig, annars är gps-kursen inte pålitlig. */
export function formatCourse(heading: number | null | undefined, speed: number | null | undefined) {
  if (heading == null || heading < 0 || speed == null || speed < 0.5) return undefined;
  const deg = Math.round(heading) % 360;
  return `${DIRS[Math.round(deg / 45) % 8]} ${deg}°`;
}

export function formatSpeed(speed: number | null | undefined) {
  if (speed == null || speed < 0.5) return undefined;
  return `${(speed * 3.6).toFixed(1).replace('.', ',')} km/h`;
}
