/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from '@react-native-community/geolocation';
import { EntitlementProvider } from '../src/access/EntitlementContext';
import DemoPositionPicker from '../src/components/DemoPositionPicker';
import { DEMO_PLACES, DEMO_POSITION_KEY, getDemoPlace, setDemoPlace } from '../src/data/demoPosition';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { getPosition } from '../src/utils/location';

// Testbygget styrs här, så att det går att prova ett publicerat bygge (false).
let mockAllow = true;
jest.mock('../src/access/testBuild', () => ({
  get ALLOW_TIER_OVERRIDE() {
    return mockAllow;
  },
}));

jest.useFakeTimers();

const g = globalThis as unknown as { __DEV__: boolean };
const realDev = g.__DEV__;
const geo = Geolocation.getCurrentPosition as jest.Mock;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);

async function render(el: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(el);
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  geo.mockClear();
  mockAllow = true;
  g.__DEV__ = realDev;
});

afterAll(() => {
  g.__DEV__ = realDev;
});

test('de fem platserna finns och prefixet devPosition: rensas med övrig lokal data', () => {
  expect(DEMO_PLACES.map((p) => p.label)).toEqual(['Gimo (Östhammar)', 'Sysslebäck (Torsby)', 'Munkfors centrum', 'Sälen fjäll', 'Stockholm City']);
  expect(LOCAL_PREFIXES).toContain('devPosition:');
  expect(DEMO_POSITION_KEY.startsWith('devPosition:')).toBe(true);
});

test('demopositionen går aldrig att aktivera när ALLOW_TIER_OVERRIDE och __DEV__ båda är false', async () => {
  mockAllow = false;
  g.__DEV__ = false;

  // Går inte att välja.
  expect(await setDemoPlace('gimo')).toBe(false);
  expect(await AsyncStorage.getItem(DEMO_POSITION_KEY)).toBeNull();

  // Ett sparat värde (t.ex. från ett äldre testbygge) ignoreras – GPS används som vanligt.
  await AsyncStorage.setItem(DEMO_POSITION_KEY, 'gimo');
  expect(await getDemoPlace()).toBeNull();
  const p = await getPosition();
  expect(p.source).toBe('gps');
  expect(geo).toHaveBeenCalledTimes(1);

  // Och väljaren visas inte i Inställningar.
  const r = await render(
    <EntitlementProvider>
      <DemoPositionPicker />
    </EntitlementProvider>,
  );
  expect(r.toJSON()).toBeNull();
  await ReactTestRenderer.act(() => r.unmount());
});

test('i testbygget: välj Gimo, markeringen syns i väljaren, getPosition ger Gimo, och Av stänger av', async () => {
  g.__DEV__ = false; // som en release-APK med ALLOW_TIER_OVERRIDE = true
  const r = await render(
    <EntitlementProvider>
      <DemoPositionPicker />
    </EntitlementProvider>,
  );
  expect(texts(r)).toContain('Demoposition av – telefonens riktiga position används.');

  const gimo = r.root.findByProps({ accessibilityLabel: 'Demoposition Gimo (Östhammar)' });
  await ReactTestRenderer.act(async () => gimo.props.onPress());
  expect(texts(r)).toContain('Demoposition: Gimo (Östhammar)');
  expect(await AsyncStorage.getItem(DEMO_POSITION_KEY)).toBe('gimo');

  const p = await getPosition();
  expect(p).toMatchObject({ latitude: 60.17577, longitude: 18.18011, accuracy: 10, source: 'demo' });
  expect(geo).not.toHaveBeenCalled();

  const off = r.root.findByProps({ accessibilityLabel: 'Demoposition av' });
  await ReactTestRenderer.act(async () => off.props.onPress());
  expect(await AsyncStorage.getItem(DEMO_POSITION_KEY)).toBeNull();
  expect((await getPosition()).source).toBe('gps');
  await ReactTestRenderer.act(() => r.unmount());
});

test('okända platser kan inte väljas', async () => {
  expect(await setDemoPlace('mars')).toBe(false);
  expect(await AsyncStorage.getItem(DEMO_POSITION_KEY)).toBeNull();
});
