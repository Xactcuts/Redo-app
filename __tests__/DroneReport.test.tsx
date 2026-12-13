/**
 * @format
 */

import React from 'react';
import { Alert, Linking, Share } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Clipboard from '@react-native-clipboard/clipboard';
import ReportDeviationScreen from '../src/screens/ReportDeviationScreen';
import {
  buildDroneReport,
  COPIED_FOR_POLICE,
  DRONE_LOG_PREFIX,
  droneLogKey,
  EMPTY_INPUT,
  LFV_DRONE_MAP_URL,
  loadDroneLog,
  POLICE_TIP_URL,
  SAGESMAN_PLACEHOLDER,
  saveToDroneLog,
  deleteFromDroneLog,
  type DroneReportInput,
} from '../src/data/droneReport';
import { ALWAYS_FREE, MODULE_TIER } from '../src/access/tiers';
import { SHARP_SCREENS } from '../src/screenTone';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { formatSweref, type Position } from '../src/utils/location';

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

jest.useFakeTimers();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];
const press = (node: ReactTestRenderer.ReactTestInstance) => ReactTestRenderer.act(async () => node.props.onPress());

const AT = new Date(2026, 11, 11, 21, 44);
const STOCKHOLM: Position = { latitude: 59.33258, longitude: 18.0649, accuracy: 12, timestamp: 0, source: 'gps' };
const FULL: DroneReportInput = {
  type: 'quadkopter',
  size: 'mas',
  lights: 'rott-gront',
  duration: '1–5 minuter',
  height: 'Ca 50–120 m',
  direction: 'nordost',
  count: 2,
  sound: 'Surrande',
  behaviours: ['Svävade', 'Cirklade över en anläggning'],
  seen: 'Två lampor, flög lågt över hamnen.',
};

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <ReportDeviationScreen navigation={{ navigate: jest.fn() } as any} route={{ key: 'k', name: 'Report Deviation', params: undefined } as any} />,
    );
  });
  return r;
}

/** Går igenom steg 1–5 med några val (utan flygväg) och hamnar på Skicka rapport. */
async function toSendStep(r: ReactTestRenderer.ReactTestRenderer) {
  await press(byLabel(r, 'Quadkopter, 4 rotorer'));
  await press(byText(r, 'Nästa'));
  await press(byLabel(r, 'Mås / kråka, Ca 0,5–1,5 m'));
  await press(byText(r, 'Nästa'));
  await press(byLabel(r, 'Blinkande rött/grönt, Som ett flygplan'));
  await press(byText(r, 'Nästa'));
  await press(byText(r, 'nordost'));
  await press(byText(r, 'Svävade'));
  await press(byText(r, 'Nästa'));
  await press(byText(r, 'Hoppa över')); // Flygväg
}

let openURL: jest.SpyInstance;
let share: jest.SpyInstance;
let alert: jest.SpyInstance;

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  jest.setSystemTime(AT);
  openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as any);
  alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

test('modulen är gratis (ALWAYS_FREE), har skarp stil och droneLog: rensas med övrig lokal data', () => {
  expect(MODULE_TIER['Report Deviation']).toBe('free');
  expect(ALWAYS_FREE).toContain('Report Deviation');
  expect(SHARP_SCREENS['Report Deviation']).toBe('accent');
  expect(LOCAL_PREFIXES).toContain('droneLog:');
  expect(droneLogKey(null).startsWith(DRONE_LOG_PREFIX)).toBe(true);
  expect(droneLogKey('abc')).toBe('droneLog:abc');
  expect(LFV_DRONE_MAP_URL).toBe('https://dronechart.lfv.se');
});

test('rapporten följer de sju S:en och innehåller alla fält och båda koordinatformaten', () => {
  const text = buildDroneReport(FULL, STOCKHOLM, AT);
  for (const s of ['STUND:', 'STÄLLE:', 'STYRKA:', 'SLAG:', 'SYMBOL:', 'SYSSELSÄTTNING:', 'SAGESMAN:']) expect(text).toContain(s);
  expect(text).toContain('STUND: 11 dec 2026 kl. 21:44, syntes i 1–5 minuter');
  expect(text).toContain('WGS 84: 59.33258, 18.06490 (±12 m)');
  expect(text).toContain(`SWEREF 99 TM: ${formatSweref(59.33258, 18.0649)}`);
  expect(text).toContain('openstreetmap.org/?mlat=59.33258&mlon=18.06490');
  expect(text).toContain('STYRKA: 2 drönare');
  expect(text).toContain('SLAG: Quadkopter, storlek som mås / kråka (ca 0,5–1,5 m), ljud: surrande');
  expect(text).toContain('SYMBOL: Blinkande rött/grönt');
  expect(text).toContain('SYSSELSÄTTNING: Svävade, cirklade över en anläggning. Flög mot nordost. Höjd: ca 50–120 m');
  expect(text).toContain(`SAGESMAN: ${SAGESMAN_PLACEHOLDER}`);
  expect(text).toContain('VAD JAG SÅG: Två lampor, flög lågt över hamnen.');
});

test('utan position ber rapporten om en beskrivning, och en position från nätet märks som ungefärlig', () => {
  expect(buildDroneReport(EMPTY_INPUT, null, AT)).toContain('Position saknas – beskriv platsen så noga du kan.');
  const net = buildDroneReport(EMPTY_INPUT, { ...STOCKHOLM, accuracy: 800, source: 'nät' }, AT);
  expect(net).toContain('Ungefärlig position (±800 m)');
  // Tomma val ger tydliga standardtexter, inte "undefined".
  expect(buildDroneReport(EMPTY_INPUT, null, AT)).not.toContain('undefined');
});

test('inget skickas automatiskt – genom alla steg anropas varken länkar, delning eller urklipp', async () => {
  const r = await render();
  expect(texts(r)).toContain('Kontroll först');
  await toSendStep(r);
  expect(texts(r)).toContain('Skicka rapport');
  expect(openURL).not.toHaveBeenCalled();
  expect(share).not.toHaveBeenCalled();
  expect(Clipboard.setString).not.toHaveBeenCalled();
  expect(alert).not.toHaveBeenCalled();
  // Positionen och tiden har fyllts i automatiskt.
  const report = texts(r).find((t) => t.startsWith('DRÖNAROBSERVATION'))!;
  expect(report).toContain('STUND: 11 dec 2026 kl. 21:44');
  expect(report).toContain('WGS 84: 59.33258, 18.06490');
  expect(report).toContain('SLAG: Quadkopter, storlek som mås / kråka');
  await ReactTestRenderer.act(() => r.unmount());
});

test('knapparna gör bara något när användaren trycker, och Ring frågar först', async () => {
  const r = await render();
  await toSendStep(r);
  const report = texts(r).find((t) => t.startsWith('DRÖNAROBSERVATION'))!;

  await press(byText(r, 'Kopiera rapport'));
  expect(Clipboard.setString).toHaveBeenLastCalledWith(report);

  await press(byText(r, 'Dela'));
  expect(share).toHaveBeenCalledWith({ title: 'Drönarobservation', message: report }, { subject: 'Drönarobservation' });

  await press(byText(r, 'Skicka sms'));
  expect(String(openURL.mock.calls[0][0]).startsWith('sms:')).toBe(true);
  expect(decodeURIComponent(String(openURL.mock.calls[0][0]))).toContain('DRÖNAROBSERVATION');

  await press(byText(r, 'Tipsa polisen'));
  expect(Clipboard.setString).toHaveBeenLastCalledWith(report);
  expect(openURL).toHaveBeenLastCalledWith(POLICE_TIP_URL);
  expect(texts(r)).toContain(COPIED_FOR_POLICE);

  expect(texts(r)).toContain('Du kan ringa 114 14 och tipsa, även från dolt nummer.');
  const calls = openURL.mock.calls.length;
  await press(byText(r, 'Ring 114 14'));
  await press(byLabel(r, 'Akut fara? Ring 112'));
  expect(alert).toHaveBeenCalledTimes(2);
  expect(openURL.mock.calls.length).toBe(calls); // inget samtal utan att användaren bekräftar
  await ReactTestRenderer.act(() => r.unmount());
});

test('efter skickat: spara i loggen, och raderingen tar bort den', async () => {
  const r = await render();
  await toSendStep(r);
  expect(texts(r)).not.toContain('Skickat?');
  await press(byText(r, 'Kopiera rapport'));
  expect(texts(r)).toContain('Skickat?');

  await press(byText(r, 'Spara i loggen'));
  const saved = await loadDroneLog(null);
  expect(saved).toHaveLength(1);
  expect(saved[0].text).toContain('WGS 84: 59.33258, 18.06490');
  expect(texts(r)).toContain('Sparade rapporter (1)');
  expect(texts(r)).toContain('Vilken typ?'); // ny rapport börjar om

  await press(byLabel(r, 'Radera sparad rapport'));
  expect(await AsyncStorage.getItem(droneLogKey(null))).toBeNull();
  expect(texts(r)).not.toContain('Sparade rapporter (1)');
  await ReactTestRenderer.act(() => r.unmount());
});

test('Radera rapporten sparar ingenting', async () => {
  const r = await render();
  await toSendStep(r);
  await press(byText(r, 'Dela'));
  await press(byText(r, 'Radera rapporten'));
  expect(await AsyncStorage.getItem(droneLogKey(null))).toBeNull();
  expect(texts(r)).toContain('Rapporten är raderad.');
  await ReactTestRenderer.act(() => r.unmount());
});

test('loggen: nyast först, högst 50, och radering per rapport', async () => {
  for (let i = 0; i < 52; i++) await saveToDroneLog('u1', `rapport ${i}`, 1000 + i);
  const list = await loadDroneLog('u1');
  expect(list).toHaveLength(50);
  expect(list[0].text).toBe('rapport 51');
  const after = await deleteFromDroneLog('u1', list[0].id);
  expect(after).toHaveLength(49);
  expect(after.some((e) => e.text === 'rapport 51')).toBe(false);
});
