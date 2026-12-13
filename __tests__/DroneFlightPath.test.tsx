/**
 * @format
 */

import React from 'react';
import { Linking, NativeModules, PermissionsAndroid, Platform, Share } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReportDeviationScreen from '../src/screens/ReportDeviationScreen';
import { buildDroneReport, EMPTY_INPUT, MAX_PATH_POINTS, pathGeoJson, pathLines } from '../src/data/droneReport';
import { POLICY } from '../src/data/privacyPolicy';
import { MAP_IMAGE_CREDIT } from '../src/reports/share';
import { formatSweref } from '../src/utils/location';

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

jest.useFakeTimers();

type R = ReactTestRenderer.ReactTestRenderer;
const texts = (r: R) => r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: R, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];
const press = (node: ReactTestRenderer.ReactTestInstance) => ReactTestRenderer.act(async () => node.props.onPress());
const map = (r: R) => r.root.findAll((n) => n.props.testID === 'flight-path-map' && typeof n.props.onPress === 'function')[0];
const tapMap = (r: R, lng: number, lat: number) => ReactTestRenderer.act(async () => map(r).props.onPress({ nativeEvent: { lngLat: [lng, lat] } }));

const HAMN = { latitude: 59.32, longitude: 18.07 };
const share = jest.fn().mockResolvedValue(true);
const clear = jest.fn().mockResolvedValue(true);
const originalOS = Platform.OS;
const setOS = (os: string) => Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os });

async function render() {
  let r!: R;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <ReportDeviationScreen navigation={{ navigate: jest.fn() } as any} route={{ key: 'k', name: 'Report Deviation', params: undefined } as any} />,
    );
  });
  return r;
}

async function toPathStep(r: R) {
  for (let i = 0; i < 4; i++) await press(byText(r, 'Nästa'));
  expect(texts(r)).toContain('Flygväg');
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  NativeModules.ReportShare = { share, clear };
  jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  jest.spyOn(PermissionsAndroid, 'request').mockResolvedValue(PermissionsAndroid.RESULTS.GRANTED);
  jest.spyOn(PermissionsAndroid, 'check').mockResolvedValue(true);
  jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as any);
  setOS('android');
});

afterAll(() => setOS(originalOS));

test('flygvägen står i rapporten under FLYGVÄG, med båda koordinatsystemen och i ordning', () => {
  const path = [HAMN, { latitude: 59.33, longitude: 18.09 }];
  const report = buildDroneReport({ ...EMPTY_INPUT, path }, null, new Date(2026, 11, 13, 21, 0));
  expect(report).toContain('FLYGVÄG (2 punkter i ordning):');
  expect(report).toContain(`  1. WGS 84: 59.32000, 18.07000 · SWEREF 99 TM: ${formatSweref(59.32, 18.07)}`);
  expect(report.indexOf('  1. WGS')).toBeLessThan(report.indexOf('  2. WGS'));
  expect(buildDroneReport(EMPTY_INPUT, null, new Date())).not.toContain('FLYGVÄG');
  expect(pathLines([HAMN])).toHaveLength(1);

  const geo = pathGeoJson(path);
  expect(geo.features.map((f) => f.geometry.type)).toEqual(['LineString', 'Point', 'Point']);
  expect(geo.features[2].properties).toEqual({ n: '2' });
  expect(pathGeoJson([HAMN]).features.map((f) => f.geometry.type)).toEqual(['Point']);
});

test('steget Flygväg: tryck på kartan, egen position, ångra och rensa – högst 12 punkter', async () => {
  const r = await render();
  await toPathStep(r);
  expect(texts(r)).toContain('Inga punkter än. Börja där du först såg drönaren.');
  expect(byText(r, 'Hoppa över')).toBeTruthy();

  await tapMap(r, 18.07, 59.32);
  expect(texts(r)).toContain('Punkt 1');
  expect(byText(r, 'Nästa')).toBeTruthy();
  await press(byText(r, 'Lägg till min position som punkt'));
  expect(texts(r)).toContain('Punkt 2');
  await press(byText(r, 'Ångra senaste punkten'));
  expect(texts(r)).toContain('Punkt 1');
  await press(byText(r, 'Rensa'));
  expect(texts(r)).toContain('Inga punkter än. Börja där du först såg drönaren.');

  for (let i = 0; i < MAX_PATH_POINTS + 3; i++) await tapMap(r, 18 + i / 100, 59.3);
  expect(texts(r)).toContain(`Punkt ${MAX_PATH_POINTS} (högst ${MAX_PATH_POINTS})`);
  expect(r.root.findAll((n) => n.props.children === 'Lägg till min position som punkt')).toHaveLength(0);
  // Inget har skickats eller delats.
  expect(share).not.toHaveBeenCalled();
  await ReactTestRenderer.act(() => r.unmount());
});

test('kartbilden tas när man går vidare och följer med som bilaga i mejlet – appen skickar inget själv', async () => {
  const r = await render();
  await toPathStep(r);
  await ReactTestRenderer.act(async () => map(r).props.onDidFinishLoadingMap());
  await tapMap(r, 18.07, 59.32);
  await tapMap(r, 18.09, 59.33);
  await press(byText(r, 'Nästa'));

  const report = texts(r).find((t) => t.startsWith('DRÖNAROBSERVATION'))!;
  expect(report).toContain('FLYGVÄG (2 punkter i ordning):');
  expect(r.root.findAll((n) => n.props.accessibilityLabel === 'Kartbild med flygvägen, 2 punkter').length).toBeGreaterThan(0);
  expect(share).not.toHaveBeenCalled();

  await press(byText(r, 'Mejla rapport med karta'));
  expect(share).toHaveBeenLastCalledWith('Drönarobservation', `${report}\n\n${MAP_IMAGE_CREDIT}`, 'file:///data/cache/BitmapUtils123.png', true);
  await press(byText(r, 'Dela'));
  expect(share.mock.calls.at(-1)[3]).toBe(false);

  // Radera rapporten tar bort kartbilden.
  await press(byText(r, 'Radera rapporten'));
  expect(clear).toHaveBeenCalled();
  expect(texts(r)).toContain('Vilken typ?');
  await ReactTestRenderer.act(() => r.unmount());
});

test('utan flygväg tas ingen kartbild, och utan mejlapp får användaren ett besked', async () => {
  share.mockResolvedValueOnce(false);
  const r = await render();
  await toPathStep(r);
  await ReactTestRenderer.act(async () => map(r).props.onDidFinishLoadingMap());
  await press(byText(r, 'Hoppa över'));
  await press(byText(r, 'Mejla rapporten'));
  expect(share.mock.calls[0][2]).toBeNull();
  expect(share.mock.calls[0][1]).not.toContain(MAP_IMAGE_CREDIT);
  expect(texts(r)).toContain('Ingen mejlapp hittades. Kopiera rapporten och klistra in den i ett mejl.');
  await ReactTestRenderer.act(() => r.unmount());
});

test('utan nät: kartan ersätts med ett besked och steget går att hoppa över', async () => {
  const r = await render();
  await toPathStep(r);
  await ReactTestRenderer.act(async () => map(r).props.onDidFailLoadingMap());
  expect(texts(r)).toContain('Kartan kräver uppkoppling');
  await press(byText(r, 'Hoppa över'));
  expect(texts(r)).toContain('Skicka rapport');
  await ReactTestRenderer.act(() => r.unmount());
});

test('iPhone: delningsrutan får rapporten och kartbilden som fil', async () => {
  setOS('ios');
  const r = await render();
  await toPathStep(r);
  await ReactTestRenderer.act(async () => map(r).props.onDidFinishLoadingMap());
  await tapMap(r, 18.07, 59.32);
  await press(byText(r, 'Nästa'));
  await press(byText(r, 'Mejla rapport med karta'));
  expect(Share.share).toHaveBeenCalledWith(
    expect.objectContaining({ url: 'file:///data/cache/BitmapUtils123.png', title: 'Drönarobservation' }),
    { subject: 'Drönarobservation' },
  );
  expect(share).not.toHaveBeenCalled();
  await ReactTestRenderer.act(() => r.unmount());
});

test('integritetspolicyn nämner OpenFreeMap och att kartbilden inte sparas i loggen', () => {
  const all = JSON.stringify(POLICY);
  expect(all).toContain('Flygvägen i drönarrapporten');
  expect(all).toContain('Den sparas aldrig i loggen.');
});
