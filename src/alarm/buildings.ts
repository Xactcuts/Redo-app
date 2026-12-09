// Larmmodulen – DEMO. Påhittade byggnader. En riktig version hämtar dem från en server
// (se backend.ts). Antalet mottagare är simulerat.
import type { Building } from './types';

export const BUILDINGS: Building[] = [
  { id: 'ekbacken', name: 'Ekbackens skola', recipients: 46, places: ['Hus A, plan 1', 'Hus B, plan 2', 'Matsalen'] },
  { id: 'bjorkdalen', name: 'Björkdalens gymnasium', recipients: 87, places: ['Aulan', 'Hus C, plan 3', 'Idrottshallen'] },
  { id: 'stadshuset', name: 'Stadshuset', recipients: 64, places: ['Plan 4, kontor', 'Receptionen'] },
  { id: 'solgarden', name: 'Solgårdens äldreboende', recipients: 38, places: ['Avdelning Lärkan', 'Entrén'] },
  { id: 'kulturhuset', name: 'Kulturhuset', recipients: 112, places: ['Biblioteket', 'Scen 1'] },
];

export const buildingById = (id: string) => BUILDINGS.find((b) => b.id === id);

/** "Ekbackens skola", "Ekbackens skola och Stadshuset", "A, B och C". */
export function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} och ${names[names.length - 1]}`;
}

export const buildingNames = (ids: string[]) => joinNames(ids.map((id) => buildingById(id)?.name ?? id));

export const totalRecipients = (ids: string[]) => ids.reduce((sum, id) => sum + (buildingById(id)?.recipients ?? 0), 0);
