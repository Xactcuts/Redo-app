// Testbygge: tillåter nivåväljaren i Inställningar även i release-APK:n (där __DEV__ är falskt),
// så att alla nivåer går att prova på en riktig telefon innan riktiga köp finns (fas 2).
// SÄTT TILL false INFÖR PUBLICERING – annars kan vem som helst låsa upp alla nivåer.
export const ALLOW_TIER_OVERRIDE = false;
