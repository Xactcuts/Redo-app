// Larmmodulen – DEMO. Simulerad lägesbild: påhittade mottagare per byggnad som svarar
// "I säkerhet" under ungefär 30 sekunder. Ungefär 95 % svarar – några står kvar som
// "Har inte svarat", så att det syns varför lägesbilden behövs.
// En riktig version ersätter detta med svar från mottagarnas telefoner.
import type { Person } from './types';

/** Påhittade förnamn – inga riktiga personer. */
const FIRST_NAMES = [
  'Anna', 'Björn', 'Cecilia', 'David', 'Elin', 'Fredrik', 'Gunilla', 'Hassan', 'Ida', 'Johan',
  'Karin', 'Leo', 'Maja', 'Nils', 'Olivia', 'Petra', 'Rasmus', 'Sara', 'Tobias', 'Ulrika',
  'Vera', 'William', 'Yasmin', 'Zakaria', 'Agnes', 'Bo', 'Clara', 'Dennis', 'Ebba', 'Filip',
  'Greta', 'Hugo', 'Isak', 'Julia', 'Kevin', 'Linnea', 'Moa', 'Noah', 'Omar', 'Lena',
];
const INITIALS = 'ABCDEFGHIJKLMNOPRSTVWÅÄÖ';

export const SIMULATION_MS = 30000;
export const RESPONSE_RATE = 0.95;
const FIRST_MS = 1500;

/** Enkel slumpgenerator med frö, så att samma larm alltid ger samma förlopp. */
export function random(seed: number) {
  // Park–Miller: tillräckligt för en demo, och samma frö ger samma ordning.
  let a = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => {
    a = (a * 16807) % 2147483647;
    return (a - 1) / 2147483646;
  };
}

const hash = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 2147483647, 7);

/**
 * `count` påhittade mottagare för en byggnad. Om `includeSelf` är satt är en av dem
 * den här telefonen – den svarar först när användaren trycker "Jag är i säkerhet".
 */
export function createPeople(buildingId: string, count: number, seed: number, includeSelf = false): Person[] {
  const rnd = random(seed + hash(buildingId));
  const simulated = includeSelf ? count - 1 : count;
  const used = new Set<string>();
  const people: Person[] = [];
  for (let i = 0; i < simulated; i++) {
    let name = '';
    for (let tries = 0; tries < 20; tries++) {
      name = `${FIRST_NAMES[Math.floor(rnd() * FIRST_NAMES.length)]} ${INITIALS[Math.floor(rnd() * INITIALS.length)]}.`;
      if (!used.has(name)) break;
    }
    used.add(name);
    const responds = rnd() < RESPONSE_RATE;
    const t = FIRST_MS + rnd() * (SIMULATION_MS - FIRST_MS);
    people.push({ id: `${buildingId}-${i + 1}`, name, respondAfterMs: responds ? Math.round(t) : null });
  }
  if (includeSelf) people.unshift({ id: `${buildingId}-self`, name: 'Du (den här telefonen)', respondAfterMs: null, self: true });
  return people;
}

export const isSafe = (p: Person, elapsedMs: number, selfSafe: boolean) =>
  p.self ? selfSafe : elapsedMs >= 0 && p.respondAfterMs !== null && p.respondAfterMs <= elapsedMs;

export type Summary = { total: number; safe: number; waiting: number };

/** Hur många som är i säkerhet `elapsedMs` efter att larmet nått telefonerna. */
export function summarize(people: Person[], elapsedMs: number, selfSafe = false): Summary {
  const safe = people.filter((p) => isSafe(p, elapsedMs, selfSafe)).length;
  return { total: people.length, safe, waiting: people.length - safe };
}
