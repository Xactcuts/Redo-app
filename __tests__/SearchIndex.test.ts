import { MODULE_TIER, type Route } from '../src/access/tiers';
import { TOPICS } from '../src/data/conditions';
import { BODY_GUIDES, GUIDES } from '../src/data/firstAid';
import { HAZARDS } from '../src/data/naturalHazards';
import { SEARCH_EXCLUDED } from '../src/data/searchExtras';
import { LINES } from '../src/data/support';
import { MAX_HITS, buildIndex, search } from '../src/search/searchIndex';

const index = buildIndex();
const first = (q: string) => search(q, { index }).hits[0];

// Skärmarna som finns i appen – samma sätt som HomeGroups.test (projektet saknar Node-typer).
const fs = require('fs') as { readFileSync: (file: string, enc: string) => string };
const APP = fs.readFileSync('App.tsx', 'utf8');

test('varje skärm finns i sökningen eller är uttryckligen undantagen', () => {
  const inIndex = new Set(index.map((e) => e.route).filter(Boolean));
  const missing = (Object.keys(MODULE_TIER) as Route[]).filter((r) => !inIndex.has(r) && !SEARCH_EXCLUDED.includes(r));
  expect(missing).toEqual([]);
});

test('varje träff leder till en skärm som finns, eller ringer en stödlinje', () => {
  for (const e of index) {
    if (e.kind === 'line') expect(e.line?.tel).toBeTruthy();
    else expect(APP.includes(`<Stack.Screen name="${e.route}"`) || APP.includes(`name="${e.route}"`)).toBe(true);
  }
});

test('alla ämnen, väderhändelser, guider och stödlinjer finns med, utan dubbletter', () => {
  const ids = index.map((e) => e.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const t of TOPICS) expect(ids).toContain(`topic:${t.id}`);
  for (const h of HAZARDS) expect(ids).toContain(`hazard:${h.id}`);
  for (const g of [...GUIDES, ...BODY_GUIDES]) expect(ids).toContain(`guide:${g.title}`);
  for (const k of Object.keys(LINES)) expect(ids).toContain(`line:${k}`);
});

test('vanliga sökningar ger rätt första träff', () => {
  expect(first('brand')).toMatchObject({ route: 'Home Fire', kind: 'screen' });
  expect(first('angest')).toMatchObject({ route: 'Mental Health', params: { topic: 'anxiety' } });
  expect(first('ångest')).toMatchObject({ route: 'Mental Health', params: { topic: 'anxiety' } });
  expect(first('fästing')).toMatchObject({ route: 'Natural Hazards', params: { hazard: 'tick' } });
  expect(first('fasting')).toMatchObject({ route: 'Natural Hazards', params: { hazard: 'tick' } });
  expect(first('vatten')).toMatchObject({ route: 'Water Crisis', kind: 'screen' });
  expect(search('vatten', { index }).hits.map((e) => e.title)).toContain('Vatten och hygien');
  expect(first('strömavbrott')).toMatchObject({ route: 'Home Preparedness', params: { tab: 'power' } });
  expect(first('stroke')).toMatchObject({ route: 'First Aid', params: { tab: 'body', guide: 'Stroke – gör AKUT-testet' } });
});

test('små stavfel går bra', () => {
  expect(first('brnad')).toMatchObject({ route: 'Home Fire' });
  expect(first('skogsbrnd')).toMatchObject({ params: { hazard: 'fire' } });
  expect(first('depresion')).toMatchObject({ params: { topic: 'depression' } });
});

test('stödlinjer hittas på namn och nummer', () => {
  expect(first('90390')).toMatchObject({ id: 'line:hjalplinjen' });
  expect(first('90 390')).toMatchObject({ id: 'line:hjalplinjen' });
  expect(first('116 006')).toMatchObject({ id: 'line:brottsoffer' });
  expect(first('020-18 18 00')).toMatchObject({ id: 'line:spes' });
  expect(first('spes')).toMatchObject({ id: 'line:spes' });
  expect(search('kvinnofrid', { index }).hits.map((e) => e.id)).toContain('line:kvinnofrid');
});

test('för kort fråga ger inga träffar, och listan har ett tak', () => {
  expect(search('', { index }).hits).toEqual([]);
  expect(search('a', { index }).hits).toEqual([]);
  expect(search('  ', { index }).hits).toEqual([]);
  expect(search('och', { index }).hits.length).toBeLessThanOrEqual(MAX_HITS);
});

test('diskret läge: Våld i nära relationer och Kvinnofridslinjen bara på de specifika orden', () => {
  const ids = (q: string, dvHidden: boolean) => search(q, { index, dvHidden }).hits.map((e) => e.id);
  const isDv = (id: string) => id === 'line:kvinnofrid' || id.includes('Domestic Violence');
  // Bredare träffar försvinner när verktyget är dolt …
  expect(ids('relation', false).some(isDv)).toBe(true);
  expect(ids('relation', true).some(isDv)).toBe(false);
  expect(ids('säkerhetsplan', true).some(isDv)).toBe(false);
  expect(ids('116016', true).some(isDv)).toBe(false);
  // … men de specifika orden visar dem.
  for (const q of ['våld', 'misshandel', 'slår mig', 'hotar mig', 'hotad', 'våldtäkt', 'övergrepp', 'kvinnofrid', 'våld i nära relation']) {
    expect(ids(q, true).some(isDv)).toBe(true);
  }
});
