// Telefonens position – används av sjöräddning, fjällsäkerhet, Håll mig i handen, hjärtstartarkartan,
// Vatten i kris och Jag är i säkerhet. Positionen sparas aldrig och skickas inte någonstans av den här filen.
//
// Reservläge (2026-12-11): inomhus och i källare hittar GPS ofta inga satelliter, och det är just där
// många är vid en kris. getPosition() försöker därför först med GPS (kort tidsgräns) och sedan, om
// positionen inte hittades (kod 2) eller tog för lång tid (kod 3), med wifi och mobilnät, där en
// nyligen känd position får användas. Felmeddelandet visas bara när båda försöken misslyckas.
import { useCallback, useEffect, useRef, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import { DEMO_ACCURACY, getDemoPlace } from '../data/demoPosition';

/** Varifrån positionen kommer: satelliter, wifi och mobilnät, eller demopositionen i testbygget. */
export type PositionSource = 'gps' | 'nät' | 'demo';

export type Position = { latitude: number; longitude: number; accuracy: number; timestamp: number; source: PositionSource };
export type PositionState =
  | { status: 'idle' }
  | { status: 'locating'; last?: Position }
  | { status: 'ok'; position: Position }
  | { status: 'error'; message: string; last?: Position };

const ERRORS: Record<number, string> = {
  1: 'Appen fick inte använda din position. Slå på platstjänster för appen i telefonens inställningar.',
  2: 'Telefonen hittar inte din position just nu, varken med GPS eller via wifi och mobilnät. Gå närmare ett fönster eller ut i det fria och försök igen.',
  3: 'Det tog för lång tid att hitta din position, både med GPS och via wifi och mobilnät. Försök igen.',
};

/** Första försöket: GPS. Kortare tidsgräns, så att reservläget hinner prövas. */
export const GPS_OPTIONS = { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 };
/** Andra försöket: wifi och mobilnät. En position från de senaste fem minuterna duger. */
export const NETWORK_OPTIONS = { enableHighAccuracy: false, timeout: 15000, maximumAge: 5 * 60 * 1000 };

type GeoError = { code: number };

function locate(options: typeof GPS_OPTIONS, source: PositionSource): Promise<Position> {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      (p) =>
        resolve({
          latitude: p.coords.latitude,
          longitude: p.coords.longitude,
          accuracy: p.coords.accuracy,
          timestamp: p.timestamp,
          source,
        }),
      (e) => reject({ code: e?.code ?? 0 } as GeoError),
      options,
    );
  });
}

const errorFor = (e: unknown) => new Error(ERRORS[(e as GeoError)?.code] ?? 'Det gick inte att hitta din position.');

async function ensurePermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true; // iOS frågar själv första gången
  const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION, {
    title: 'Använda din position?',
    message: 'Din position visas bara i appen och sparas inte.',
    buttonPositive: 'Tillåt',
    buttonNegative: 'Inte nu',
  });
  return result === PermissionsAndroid.RESULTS.GRANTED;
}

/**
 * Telefonens position. I testbygget returneras en vald demoposition direkt (källa 'demo').
 * Annars GPS först, och wifi och mobilnät om GPS inte hittar positionen eller tar för lång tid.
 * Nekad behörighet (kod 1) ger inget nytt försök.
 */
export async function getPosition(): Promise<Position> {
  const demo = await getDemoPlace();
  if (demo) {
    return { latitude: demo.latitude, longitude: demo.longitude, accuracy: DEMO_ACCURACY, timestamp: Date.now(), source: 'demo' };
  }
  if (!(await ensurePermission())) throw new Error(ERRORS[1]);
  try {
    return await locate(GPS_OPTIONS, 'gps');
  } catch (e) {
    const code = (e as GeoError)?.code;
    if (code !== 2 && code !== 3) throw errorFor(e);
  }
  try {
    return await locate(NETWORK_OPTIONS, 'nät');
  } catch (e) {
    throw errorFor(e);
  }
}

/** Hämtar positionen, och hämtar den direkt när komponenten visas om `auto` är satt. */
export function usePosition(auto = false) {
  const [state, setState] = useState<PositionState>({ status: 'idle' });
  const mounted = useRef(true);
  const last = useRef<Position | undefined>(undefined);

  const refresh = useCallback(async () => {
    setState({ status: 'locating', last: last.current });
    try {
      const position = await getPosition();
      last.current = position;
      if (mounted.current) setState({ status: 'ok', position });
      return position;
    } catch (e) {
      if (mounted.current) setState({ status: 'error', message: (e as Error).message, last: last.current });
      return null;
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    if (auto) refresh();
    return () => {
      mounted.current = false;
    };
  }, [auto, refresh]);

  return { state, refresh };
}

// ---- Format -------------------------------------------------------------------------

const pad = (n: number, w: number) => String(n).padStart(w, '0');

/** Grader och decimalminuter, som man anger position till sjöss: N 59° 19,456′ E 018° 04,123′. */
export function formatDDM(lat: number, lon: number) {
  const part = (v: number, pos: string, neg: string, degWidth: number) => {
    const abs = Math.abs(v);
    let deg = Math.floor(abs);
    let min = Math.round((abs - deg) * 60 * 1000) / 1000;
    if (min >= 60) {
      deg += 1;
      min = 0;
    }
    const [whole, frac] = min.toFixed(3).split('.');
    return `${v < 0 ? neg : pos} ${pad(deg, degWidth)}° ${pad(Number(whole), 2)},${frac}′`;
  };
  return `${part(lat, 'N', 'S', 2)}  ${part(lon, 'E', 'W', 3)}`;
}

/** Decimalgrader, som i kartappar: 59.32427, 18.06871. */
export const formatDecimal = (lat: number, lon: number) => `${lat.toFixed(5)}, ${lon.toFixed(5)}`;

export const formatAccuracy = (m: number) => `±${Math.max(1, Math.round(m))} m`;

/**
 * Noggrannheten som den visas på skärmen: "Ungefärlig position (±800 m)" när positionen kommer från
 * wifi och mobilnät, annars bara "±12 m". En demoposition visas som en vanlig GPS-position –
 * markeringen "Demoposition" finns bara i Inställningar.
 */
export const formatPositionNote = (p: Pick<Position, 'accuracy' | 'source'>) =>
  p.source === 'nät' ? `Ungefärlig position (${formatAccuracy(p.accuracy)})` : formatAccuracy(p.accuracy);

export function formatDistance(m: number) {
  if (m < 1000) return `${Math.round(m / 10) * 10} m`;
  return `${(m / 1000).toFixed(1).replace('.', ',')} km`;
}

// ---- Avstånd och riktning --------------------------------------------------------------

const rad = (d: number) => (d * Math.PI) / 180;

/** Avstånd i meter mellan två punkter (haversine). */
export function distanceMeters(aLat: number, aLon: number, bLat: number, bLon: number) {
  const dLat = rad(bLat - aLat);
  const dLon = rad(bLon - aLon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

const DIRECTIONS = ['norr', 'nordost', 'öster', 'sydost', 'söder', 'sydväst', 'väster', 'nordväst'];

/** Väderstreck från a till b, t.ex. "nordost". */
export function compassDirection(aLat: number, aLon: number, bLat: number, bLon: number) {
  const y = Math.sin(rad(bLon - aLon)) * Math.cos(rad(bLat));
  const x = Math.cos(rad(aLat)) * Math.sin(rad(bLat)) - Math.sin(rad(aLat)) * Math.cos(rad(bLat)) * Math.cos(rad(bLon - aLon));
  const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return DIRECTIONS[Math.round(deg / 45) % 8];
}

// ---- Länkar till kartor --------------------------------------------------------------------

/** Vägbeskrivning till fots i telefonens kartapp. */
export function directionsUrl(lat: number, lon: number, os: string = Platform.OS) {
  return os === 'ios'
    ? `https://maps.apple.com/?daddr=${lat},${lon}&dirflg=w`
    : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}&travelmode=walking`;
}

/** Länk som visar en punkt på kartan – fungerar för den som får ett sms. */
export const mapLink = (lat: number, lon: number) =>
  `https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lon.toFixed(5)}#map=15/${lat.toFixed(5)}/${lon.toFixed(5)}`;

// ---- SWEREF 99 TM – rutnätet på svenska fjällkartor ------------------------------------------

/**
 * WGS 84 till SWEREF 99 TM (Lantmäteriets formler för Gauss–Krügers projektion,
 * GRS 80, medelmeridian 15° Ö, skala 0,9996, falsk östlig 500 000 m).
 * Ger nord- och östkoordinat i meter, avrundade till hela meter.
 */
export function toSweref99TM(lat: number, lon: number) {
  const a = 6378137;
  const f = 1 / 298.257222101;
  const k0 = 0.9996;
  const e2 = f * (2 - f);
  const n = f / (2 - f);
  const aRoof = (a / (1 + n)) * (1 + n ** 2 / 4 + n ** 4 / 64);
  const A = e2;
  const B = (5 * e2 ** 2 - e2 ** 3) / 6;
  const C = (104 * e2 ** 3 - 45 * e2 ** 4) / 120;
  const D = (1237 * e2 ** 4) / 1260;
  const beta = [
    n / 2 - (2 * n ** 2) / 3 + (5 * n ** 3) / 16 + (41 * n ** 4) / 180,
    (13 * n ** 2) / 48 - (3 * n ** 3) / 5 + (557 * n ** 4) / 1440,
    (61 * n ** 3) / 240 - (103 * n ** 4) / 140,
    (49561 * n ** 4) / 161280,
  ];
  const phi = rad(lat);
  const s = Math.sin(phi);
  const phiStar = phi - s * Math.cos(phi) * (A + B * s ** 2 + C * s ** 4 + D * s ** 6);
  const dLambda = rad(lon - 15);
  const xi = Math.atan(Math.tan(phiStar) / Math.cos(dLambda));
  const eta = Math.atanh(Math.cos(phiStar) * Math.sin(dLambda));
  let x = xi;
  let y = eta;
  beta.forEach((b, i) => {
    const k = 2 * (i + 1);
    x += b * Math.sin(k * xi) * Math.cosh(k * eta);
    y += b * Math.cos(k * xi) * Math.sinh(k * eta);
  });
  return { north: Math.round(k0 * aRoof * x), east: Math.round(k0 * aRoof * y + 500000) };
}

/** Som på fjällkartan: N 6581098  E 674345 (SWEREF 99 TM). */
export function formatSweref(lat: number, lon: number) {
  const { north, east } = toSweref99TM(lat, lon);
  return `N ${north}  E ${east}`;
}
