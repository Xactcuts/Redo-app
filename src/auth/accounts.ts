import type { Route } from '../access/tiers';

// Konton (beslut 2026-12-16): första versionen har inga konton och sparar allt bara på telefonen.
// Inloggningen och allt som kräver Firebase döljs i alla byggen, men koden finns kvar till senare.
// Planerna (säkerhetsplan, barnets plan) och substansloggen sparas bara lokalt även när Firebase kommer.
// SÄTT TILL true först när Firebase är inkopplat, integritetspolicyn är uppdaterad och PRIVACY_VERSION höjd.
export const ACCOUNTS_ENABLED = false;

/**
 * Skärmar som bara fungerar med konto. Utan konton döljs de överallt – startsidan, sökningen och länkar från
 * andra skärmar – men koden och skärmen ligger kvar. Humördagboken sparas i Firestore (lokal lagring blir en
 * egen uppgift senare).
 */
export const ACCOUNT_ONLY_ROUTES: Route[] = ['Mood Tracking'];

/** Sant om skärmen ska synas i den här versionen. */
export function isRouteShown(route: Route): boolean {
  return ACCOUNTS_ENABLED || !ACCOUNT_ONLY_ROUTES.includes(route);
}
