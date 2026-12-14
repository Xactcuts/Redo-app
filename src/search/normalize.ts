// Normalisering för sökningen: gemener, utan å, ä och ö, utan skiljetecken. Allt sker lokalt i telefonen.
// En egen teckentabell i stället för String.normalize('NFD'), så att det fungerar likadant i Hermes och i Jest.

const FOLD: Record<string, string> = {
  å: 'a', ä: 'a', à: 'a', á: 'a', â: 'a', ã: 'a',
  ö: 'o', ø: 'o', ò: 'o', ó: 'o', ô: 'o', õ: 'o',
  é: 'e', è: 'e', ê: 'e', ë: 'e',
  ü: 'u', ú: 'u', ù: 'u', û: 'u',
  í: 'i', ì: 'i', î: 'i', ï: 'i',
  æ: 'ae', ç: 'c', ñ: 'n', ß: 'ss',
};

/** "Ångest och ORO!" → "angest och oro" */
export function norm(s: string): string {
  return s
    .toLocaleLowerCase('sv-SE')
    .replace(/[\u0080-￿]/g, (c) => FOLD[c] ?? c)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export const tokens = (s: string): string[] => norm(s).split(' ').filter(Boolean);

export const digits = (s: string): string => s.replace(/\D/g, '');

/**
 * Antal ändringar (byta, ta bort, lägga till eller kasta om två grannar) mellan a och b.
 * Slutar räkna när `max` överskrids och ger då max + 1.
 */
export function typoDistance(a: string, b: string, max = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return Math.min(prev[b.length], max + 1);
}

/** Hur många stavfel ett ord får ha: inga under 4 bokstäver, ett upp till 6, två från 7. */
export const allowedTypos = (word: string) => (word.length < 4 ? 0 : word.length < 7 ? 1 : 2);
