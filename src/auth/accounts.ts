// Konton (beslut 2026-12-16): första versionen har inga konton och sparar allt bara på telefonen.
// Inloggningen och allt som kräver Firebase döljs i alla byggen, men koden finns kvar till senare.
// Planerna (säkerhetsplan, barnets plan) och substansloggen sparas bara lokalt även när Firebase kommer.
// SÄTT TILL true först när Firebase är inkopplat, integritetspolicyn är uppdaterad och PRIVACY_VERSION höjd.
export const ACCOUNTS_ENABLED = false;
