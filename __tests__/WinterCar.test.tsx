/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import WinterCarScreen from '../src/screens/WinterCarScreen';
import { ALL_ITEM_IDS, CATEGORIES, EV_SECTIONS, WINTER_LINKS } from '../src/data/winterCar';
import { ALL_ITEM_IDS as HOME_IDS } from '../src/data/preparedness';
import { LOCAL_PREFIXES } from '../src/data/userData';

jest.useFakeTimers();

let mockTier = 'free';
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
  mockTier = 'free';
});

// Ingen inloggad användare – checklistan ska fungera ändå.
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

async function render(tab?: 'kit' | 'event' | 'before' | 'ev') {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <WinterCarScreen navigation={{ navigate: jest.fn() } as any} route={{ key: 'k', name: 'Winter Car', params: tab ? { tab } : undefined } as any} />,
    );
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('punkterna har unika id, egna prefix och kan rensas', () => {
  expect(new Set(ALL_ITEM_IDS).size).toBe(ALL_ITEM_IDS.length);
  expect(CATEGORIES.flatMap((c) => c.items.map((i) => i.label))).toEqual(
    expect.arrayContaining(['Varningstriangel', 'Snöskyffel', 'Startkablar', 'Bogseringslina']),
  );
  expect(LOCAL_PREFIXES).toContain('winterCar:');
  expect(HOME_IDS.some((id) => ALL_ITEM_IDS.includes(id))).toBe(false);
});

test('packlistan går att bocka av utan konto och sparas', async () => {
  const r = await render();
  expect(texts(r)).toContain(`0 av ${ALL_ITEM_IDS.length} klara`);
  await ReactTestRenderer.act(() => byText(r, 'Synas och varna').props.onPress());
  await ReactTestRenderer.act(async () => byLabel(r, 'Varningstriangel').props.onPress());
  expect(texts(r)).toContain(`1 av ${ALL_ITEM_IDS.length} klara`);
  expect(JSON.parse((await AsyncStorage.getItem('winterCar:guest'))!)).toEqual(['warn1']);
  await ReactTestRenderer.act(() => r.unmount());
});

test('om något händer: varna, lämna, larma och råd om avgasröret', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Om något händer').props.onPress());
  expect(texts(r)).toEqual(expect.arrayContaining(['VARNA', 'LÄMNA', 'LARMA']));
  expect(texts(r).some((t) => t.includes('avgasröret fritt från snö'))).toBe(true);
  expect(texts(r).some((t) => t.includes('aldrig campingkök'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});

test('innan du åker: regler om vinterdäck och länkar till källorna', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const r = await render('before');
  expect(texts(r).some((t) => t.includes('1 december till 31 mars'))).toBe(true);
  await ReactTestRenderer.act(() => byLabel(r, `Öppna ${WINTER_LINKS[0].title}`).props.onPress());
  expect(openSpy).toHaveBeenCalledWith(expect.stringContaining('trafikverket.se'));
  await ReactTestRenderer.act(() => byLabel(r, 'Ring 112 vid olycka eller fara för liv').props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa 112?', expect.any(String), expect.any(Array));
  await ReactTestRenderer.act(() => r.unmount());
});

test('olycksdelen länkar till På vägen', async () => {
  const navigate = jest.fn();
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<WinterCarScreen navigation={{ navigate } as any} route={{ key: 'k', name: 'Winter Car', params: { tab: 'event' } } as any} />);
  });
  await ReactTestRenderer.act(() => byText(r, 'Steg för steg vid trafik- och viltolycka ›').props.onPress());
  expect(navigate).toHaveBeenCalledWith('Road Safety');
  await ReactTestRenderer.act(() => r.unmount());
});

test('elbil: fliken kräver Premium, men rådet om att bli stående med elbil är gratis', async () => {
  let r = await render('event');
  expect(texts(r).some((t) => t.includes('Har du elbil'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, 'Elbil').props.onPress());
  expect(texts(r)).toContain('Råd om elbil i kyla ingår i Premium');
  expect(texts(r)).not.toContain(EV_SECTIONS[0].title);
  await ReactTestRenderer.act(() => r.unmount());

  mockTier = 'premium';
  r = await render('ev');
  expect(texts(r)).toEqual(expect.arrayContaining(EV_SECTIONS.map((s) => s.title)));
  expect(texts(r).some((t) => t.includes('Ett kallt batteri ger kortare räckvidd'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, 'Starthjälp och 12-voltsbatteriet').props.onPress());
  expect(texts(r).some((t) => t.includes('ge starthjälp till en annan bil'))).toBe(true);
  expect(texts(r).some((t) => t.includes('Ett kallt batteri ger kortare räckvidd'))).toBe(false);
  await ReactTestRenderer.act(() => r.unmount());
});
