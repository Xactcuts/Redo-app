import { CRISIS_WORDS } from '../src/data/searchExtras';
import { norm } from '../src/search/normalize';
import { buildIndex, isCrisisQuery, search } from '../src/search/searchIndex';

const index = buildIndex();
const ALL = Object.values(CRISIS_WORDS).flat();

test('krisorden innehåller de godkända orden och tilläggen under Akut', () => {
  expect(CRISIS_WORDS.acute).toEqual(expect.arrayContaining(['akut', 'det brinner', 'hjärtstopp', 'andas inte', 'medvetslös']));
  expect(CRISIS_WORDS.suicide).toEqual(expect.arrayContaining(['självmord', 'ta livet av mig', 'vill inte leva']));
  expect(CRISIS_WORDS.violence).toContain('våld');
});

test('varje krisord känns igen, med och utan å, ä och ö', () => {
  for (const w of ALL) {
    expect(isCrisisQuery(w)).toBe(true);
    expect(isCrisisQuery(norm(w))).toBe(true);
    expect(isCrisisQuery(`jag ${w}`)).toBe(true);
  }
});

test('krisord i en mening och med ett stavfel', () => {
  expect(isCrisisQuery('jag vill inte leva längre')).toBe(true);
  expect(isCrisisQuery('självmordstankar')).toBe(true);
  expect(isCrisisQuery('sjalvmrod')).toBe(true);
  expect(isCrisisQuery('han slår mig')).toBe(true);
});

test('vanliga sökningar är inte krisord', () => {
  for (const q of ['brand', 'vatten', 'hotell', 'ångest', 'fästing', 'storm', 'valda', 'akuten']) expect(isCrisisQuery(q)).toBe(false);
});

test('krisord ger krisblocket, och krisinnehåll kommer först bland träffarna', () => {
  const r = search('vill inte leva', { index });
  expect(r.crisis).toBe(true);
  expect(r.hits[0].crisis).toBe(true);
  expect(search('brand', { index }).crisis).toBe(false);
});

test('krisblocket visas även i diskret läge', () => {
  expect(search('våld', { index, dvHidden: true }).crisis).toBe(true);
});
