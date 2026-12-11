/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MountainSafetyScreen from '../src/screens/MountainSafetyScreen';
import { ALL_ITEM_IDS, MOUNTAIN_LINKS } from '../src/data/mountainSafety';
import { ALL_ITEM_IDS as HOME_IDS } from '../src/data/preparedness';
import { ALL_ITEM_IDS as CAR_IDS } from '../src/data/winterCar';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { formatSweref, toSweref99TM } from '../src/utils/location';

// Nivåer: testerna körs på högsta nivån, utom där gratisnivån prövas.
let mockTier = 'enterprise';
jest.mock('../src/access/EntitlementContext', () => {
  const { atLeast } = jest.requireActual('../src/access/tiers');
  return {
    useEntitlement: () => ({ tier: mockTier, source: 'dev', canOverride: false, setDevTier: () => {}, allows: (need: any) => atLeast(mockTier, need), hasAccess: () => true }),
  };
});
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => true }),
}));
afterEach(() => {
  mockTier = 'enterprise';
});


jest.useFakeTimers();

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render(tab?: 'alarm' | 'prep' | 'advice') {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <MountainSafetyScreen
        navigation={{ navigate: jest.fn() } as any}
        route={{ key: 'k', name: 'Mountain Safety', params: tab ? { tab } : undefined } as any}
      />,
    );
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('SWEREF 99 TM som på fjällkartan', () => {
  // På medelmeridianen 15° Ö är östkoordinaten exakt 500 000 m.
  expect(toSweref99TM(60, 15)).toEqual({ north: 6651411, east: 500000 });
  // Kebnekaise ligger runt N 7 535 900, E 647 700.
  const keb = toSweref99TM(67.9, 18.52);
  expect(Math.abs(keb.north - 7535900)).toBeLessThan(100);
  expect(Math.abs(keb.east - 647700)).toBeLessThan(100);
  expect(formatSweref(59.33258, 18.0649)).toBe('N 6581098  E 674345');
});

test('visar positionen för fjällkartan och delar den via sms', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();
  expect(texts(r)).toContain('N 6581098  E 674345');
  expect(texts(r)).toContain('59.33258, 18.06490 · ±12 m');
  await ReactTestRenderer.act(() => byLabel(r, 'Dela position via sms').props.onPress());
  const body = decodeURIComponent((openSpy.mock.calls[0][0] as string).split('body=')[1]);
  expect(body).toContain('NÖDLÄGE I FJÄLLEN');
  expect(body).toContain('N 6581098  E 674345');
  expect(body).toContain('fjällräddning');
  await ReactTestRenderer.act(() => r.unmount());
});

test('ring 112 och 114 14 frågar först, hjälptelefoner förklaras', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const r = await render();
  await ReactTestRenderer.act(() => byLabel(r, 'Ring 112 och begär fjällräddning').props.onPress());
  expect(alertSpy).toHaveBeenLastCalledWith('Ringa 112 – fjällräddning?', expect.any(String), expect.any(Array));
  await ReactTestRenderer.act(() => byLabel(r, 'Ring polisen 114 14').props.onPress());
  expect(alertSpy).toHaveBeenLastCalledWith('Ringa Polisen 114 14?', expect.any(String), expect.any(Array));
  expect(texts(r).some((t) => t.includes('hjälptelefon'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});

test('packlistan sparas lokalt utan konto med eget prefix', async () => {
  expect(new Set(ALL_ITEM_IDS).size).toBe(ALL_ITEM_IDS.length);
  expect(ALL_ITEM_IDS.some((id) => HOME_IDS.includes(id) || CAR_IDS.includes(id))).toBe(false);
  expect(LOCAL_PREFIXES).toContain('mountain:');
  const r = await render('prep');
  expect(texts(r)).toContain(`0 av ${ALL_ITEM_IDS.length} klara`);
  await ReactTestRenderer.act(() => byText(r, 'Hitta och larma').props.onPress());
  await ReactTestRenderer.act(async () => byLabel(r, 'Kompass').props.onPress());
  expect(JSON.parse((await AsyncStorage.getItem('mountain:guest'))!)).toEqual(['mnav2']);
  await ReactTestRenderer.act(() => r.unmount());
});

test('råden går att fälla ut och länkarna öppnar källorna', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render('advice');
  await ReactTestRenderer.act(() => byText(r, 'Vadning över vattendrag').props.onPress());
  expect(texts(r).some((t) => t.includes('Lossa höftbältet'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, 'Rastskydd och nödlådor').props.onPress());
  expect(texts(r).some((t) => t.includes('aldrig campingkök inomhus'))).toBe(true);
  await ReactTestRenderer.act(() => byLabel(r, `Öppna ${MOUNTAIN_LINKS[0].title}`).props.onPress());
  expect(openSpy).toHaveBeenCalledWith(expect.stringContaining('fjallsakerhetsradet.se'));
  await ReactTestRenderer.act(() => r.unmount());
});

test('gratis: larmfliken är öppen, före turen och råden kräver Premium', async () => {
  mockTier = 'free';
  let r = await render('alarm');
  expect(texts(r)).toContain('Ring 112 – begär fjällräddning');
  expect(texts(r).some((t) => t.includes('ingår i Premium'))).toBe(false);
  await ReactTestRenderer.act(() => r.unmount());
  r = await render('prep');
  expect(texts(r)).toContain('Planering och packlista för fjällturen ingår i Premium');
  await ReactTestRenderer.act(() => r.unmount());
  r = await render('advice');
  expect(texts(r)).toContain('Råd i fjällen ingår i Premium');
  await ReactTestRenderer.act(() => r.unmount());
});
