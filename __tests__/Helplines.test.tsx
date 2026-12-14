/**
 * @format
 */

import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import HelplineList, { callHelpline, callPrompt } from '../src/components/HelplineList';
import {
  CHILD_CALL_LINES,
  CLOSED_HINT,
  CLOSED_HINT_SHORT,
  HELPLINES,
  HOURS_NOTE,
  LINES,
  LONELINESS_LINES,
  RELATIVE_LINES,
  SUBSTANCE_LINES,
  VIOLENCE_LINES,
  type Helpline,
  helplineLine,
  isLimited,
} from '../src/data/support';
import { CRISIS_LINES } from '../src/data/crisisManagement';
import { HELP_LINES } from '../src/data/helpSomeone';
import { DV_LINES } from '../src/data/domesticViolence';
import { PARENT_LINES } from '../src/data/childSupportGuides';
import { TOPICS } from '../src/data/conditions';

jest.useFakeTimers();

const ALL_LINES: Helpline[] = [
  ...Object.values(LINES),
  ...HELPLINES,
  ...LONELINESS_LINES,
  ...SUBSTANCE_LINES,
  ...VIOLENCE_LINES,
  ...CHILD_CALL_LINES,
  ...RELATIVE_LINES,
  ...CRISIS_LINES,
  ...HELP_LINES,
  ...DV_LINES,
  ...PARENT_LINES,
  ...TOPICS.flatMap((t) => t.lines),
];

// KONTROLLERA: ägaren kontrollerar i webbläsaren. mind.se och giftinformation.se blockerar automatisk läsning,
// så Självmordslinjen, Äldrelinjen, Föräldralinjen och Giftinformationscentralen har inga kontrollerade öppettider än.
const UNCHECKED_TEL = ['90101', '020222233', '020852000', '0104566700'];
// 112 är nödnumret, inte en stödlinje, och ingen källa anger en öppettid för det (kontrollerat 2026-12-14).
const isEmergency = (h: Helpline) => h.title === '112';

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);

async function render(lines: Helpline[]) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<HelplineList lines={lines} />);
  });
  return r;
}

test('varje linje med nummer har öppettider', () => {
  const missing = ALL_LINES.filter((h) => h.tel && !h.hours && !UNCHECKED_TEL.includes(h.tel) && !isEmergency(h));
  expect(missing.map((h) => h.title)).toEqual([]);
});

test('linjerna utan kontrollerade öppettider har inga påhittade tider', () => {
  for (const h of ALL_LINES.filter((l) => l.tel && UNCHECKED_TEL.includes(l.tel))) expect(h.hours).toBeUndefined();
});

test('numren i LINES är oförändrade', () => {
  expect(Object.fromEntries(Object.entries(LINES).map(([k, h]) => [k, h.tel]))).toEqual({
    r112: '112', sjalvmord: '90101', r1177: '1177', hjalplinjen: '90390', medmanniska: '087021680', prast: '112',
    bris: '116111', brisVuxen: '0771505050', aldre: '020222233', foraldra: '020852000', anhorig: '0200239500',
    spes: '020181800', friskfri: '020208018', narstaende: '0200125085', alkohol: '020844448', drog: '020919191',
    sluta: '020840000', spel: '020819100', gift: '0104566700', kvinnofrid: '116016', stodMan: '020808080',
    stodTrans: '020550000', brottsoffer: '116006', valjAttSluta: '020555666', polisen: '11414', info11313: '11313',
  });
});

test('öppettiden står direkt efter numret', () => {
  expect(helplineLine(LINES.spes)).toBe('020-18 18 00 · alla dagar kl. 19–22, chatt ons och sön kl. 19–21 · för dig som har förlorat någon genom självmord');
  expect(helplineLine(LINES.medmanniska)).toBe('08-702 16 80 · samtal varje natt kl. 21–06, chatt lör–tis kl. 21–24');
  // Där titeln är numret står tiden sist.
  expect(helplineLine(LINES.r1177)).toBe('Sjukvårdsrådgivning · dygnet runt');
  // Utan öppettid visas texten som förut.
  expect(helplineLine(LINES.sjalvmord)).toBe(LINES.sjalvmord.text);
});

test('dygnet runt räknas inte som begränsat', () => {
  expect(isLimited(LINES.hjalplinjen)).toBe(false);
  expect(isLimited(LINES.bris)).toBe(false);
  expect(isLimited(LINES.kvinnofrid)).toBe(false);
  expect(isLimited(LINES.sjalvmord)).toBe(false);
  expect(isLimited(LINES.spes)).toBe(true);
  expect(isLimited(LINES.prast)).toBe(true);
});

test('listan visar hänvisningen när någon linje inte är öppen dygnet runt', async () => {
  const r = await render(RELATIVE_LINES);
  expect(texts(r)).toEqual(expect.arrayContaining([CLOSED_HINT, HOURS_NOTE, helplineLine(LINES.spes)]));
  r.unmount();
});

test('listan visar ingen hänvisning när alla linjer är öppna dygnet runt', async () => {
  const r = await render(HELPLINES.filter((h) => h.home));
  expect(texts(r)).not.toContain(CLOSED_HINT);
  expect(texts(r)).not.toContain(HOURS_NOTE);
  r.unmount();
});

test('ringfrågan visar öppettiden och, vid begränsade tider, hänvisningen', () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  callHelpline(LINES.spes);
  expect(alertSpy).toHaveBeenCalledWith('Ringa SPES?', expect.stringContaining('Öppettider: alla dagar kl. 19–22'), expect.any(Array));
  expect(alertSpy.mock.calls[0][1]).toContain(CLOSED_HINT_SHORT);

  expect(callPrompt(LINES.hjalplinjen)).toBe('Öppettider: dygnet runt.\n\nDu kommer att lämna appen och ringa.');
  expect(callPrompt(LINES.sjalvmord)).toBe('Du kommer att lämna appen och ringa.');
  alertSpy.mockRestore();
});

test('Frisk och Fris anhöriglinje heter Närståendelinjen', () => {
  const eating = TOPICS.find((t) => t.id === 'eating')!;
  const line = eating.lines.find((l) => l.tel === '0200125085')!;
  expect(line.title).toBe('Närståendelinjen');
  expect(line.url).toBe('https://www.friskfri.se/fa-stod/narstaendelinjen/');
  expect(line.hours).toBe('korta telefontider vissa dagar – se tiderna på webben');
});
