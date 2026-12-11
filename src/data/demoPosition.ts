// Demoposition – bara för testbygget (filminspelning och demonstrationer).
//
// När en plats är vald returnerar getPosition() den direkt i alla moduler som använder positionen,
// med noggrannheten ±10 m och källan 'demo'. Valet sparas bara på telefonen (prefix devPosition:,
// finns i LOCAL_PREFIXES) och läses och skrivs ALDRIG när canOverrideTier() är falskt, alltså när
// både __DEV__ och ALLOW_TIER_OVERRIDE är falska. Koordinaterna är ungefärliga ortscentrum.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { canOverrideTier } from '../access/override';

export const DEMO_POSITION_KEY = 'devPosition:selected';
export const DEMO_ACCURACY = 10;

export type DemoPlace = { id: string; label: string; latitude: number; longitude: number };

export const DEMO_PLACES: DemoPlace[] = [
  { id: 'gimo', label: 'Gimo (Östhammar)', latitude: 60.17577, longitude: 18.18011 },
  { id: 'syssleback', label: 'Sysslebäck (Torsby)', latitude: 60.72981, longitude: 12.87383 },
  { id: 'munkfors', label: 'Munkfors centrum', latitude: 59.83521, longitude: 13.54446 },
  { id: 'salen', label: 'Sälen fjäll', latitude: 61.16473, longitude: 13.17389 },
  { id: 'stockholm', label: 'Stockholm City', latitude: 59.33258, longitude: 18.0649 },
];

export const demoPlace = (id: unknown) => DEMO_PLACES.find((p) => p.id === id) ?? null;

/** Den valda demopositionen, eller null. Alltid null utanför utvecklarbygge och testbygge. */
export async function getDemoPlace(): Promise<DemoPlace | null> {
  // Ett fel här får aldrig hindra den riktiga positionen – då används GPS som vanligt.
  try {
    if (!canOverrideTier()) return null;
    return demoPlace(await AsyncStorage.getItem(DEMO_POSITION_KEY));
  } catch {
    return null;
  }
}

/** Väljer en demoposition (null = Av). Gör ingenting utanför utvecklarbygge och testbygge. */
export async function setDemoPlace(id: string | null): Promise<boolean> {
  if (!canOverrideTier()) return false;
  if (id && !demoPlace(id)) return false;
  try {
    if (id) await AsyncStorage.setItem(DEMO_POSITION_KEY, id);
    else await AsyncStorage.removeItem(DEMO_POSITION_KEY);
    return true;
  } catch {
    return false;
  }
}
