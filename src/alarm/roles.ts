// Larmmodulen – DEMO. Roller i bevakningscentralen och vilka byggnader de får se och larma.
// En riktig version hämtar rollen från inloggningen (se backend.ts).
import { BUILDINGS } from './buildings';
import type { Role } from './types';

export const ROLES: Role[] = [
  { id: 'safetyChief', title: 'Kommunens säkerhetschef', buildingIds: 'all' },
  { id: 'principalEkbacken', title: 'Rektor Ekbackens skola', buildingIds: ['ekbacken'] },
];

export const DEFAULT_ROLE = ROLES[0].id;

export const roleById = (id: string) => ROLES.find((r) => r.id === id) ?? ROLES[0];

/** Byggnaderna som rollen får se och larma. */
export const allowedBuildingIds = (roleId: string): string[] => {
  const role = roleById(roleId);
  return role.buildingIds === 'all' ? BUILDINGS.map((b) => b.id) : role.buildingIds;
};

export const canAlarm = (roleId: string, buildingId: string) => allowedBuildingIds(roleId).includes(buildingId);
