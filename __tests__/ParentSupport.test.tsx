/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ParentSupportScreen from '../src/screens/ParentSupportScreen';
import { ALWAYS_FREE, FEATURE_TIER, hasAccess } from '../src/access/tiers';
import { PARENT_LINES, PARENT_SOURCES, PREP_PREFIX, TALK_AGES } from '../src/data/childSupportGuides';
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
jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: { uid: 'p1' }, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render(tab?: 'talk' | 'grief' | 'parent', navigate = jest.fn()) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <ParentSupportScreen navigation={{ navigate } as any} route={{ key: 'k', name: 'Parent Support', params: tab ? { tab } : undefined } as any} />,
    );
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});
afterEach(() => {
  mockTier = 'free';
});

test('skärmen är alltid gratis och verktyget kräver Premium', () => {
  expect(ALWAYS_FREE).toContain('Parent Support');
  expect(hasAccess('free', 'Parent Support')).toBe(true);
  expect(FEATURE_TIER.parentPrep).toBe('premium');
  expect(FEATURE_TIER.winterCarEv).toBe('premium');
  expect(LOCAL_PREFIXES).toContain(PREP_PREFIX);
});

test('prata om kris: råd per ålder går att växla', async () => {
  const r = await render();
  expect(texts(r)).toEqual(expect.arrayContaining(['Så kan du prata', 'Efter barnets ålder', '3–6 år', '7–12 år', '13 år och äldre']));
  expect(texts(r)).toContain(`•  ${TALK_AGES[0].points[0]}`);
  await ReactTestRenderer.act(() => byText(r, '13 år och äldre').props.onPress());
  expect(texts(r)).toContain(`•  ${TALK_AGES[2].points[0]}`);
  expect(texts(r)).not.toContain(`•  ${TALK_AGES[0].points[0]}`);
  await ReactTestRenderer.act(() => r.unmount());
});

test('sorg och skilsmässa: reaktioner och vad som hjälper', async () => {
  const r = await render('grief');
  expect(texts(r)).toEqual(expect.arrayContaining(['Hur barn kan reagera', 'Förskolebarn (3–6 år)', 'Det här hjälper barnet', 'Sök hjälp om']));
  expect(texts(r).some((t) => t.includes('inte beror på barnet'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});

test('föräldraläge: stödlinjerna är gratis, Förbered samtalet är låst', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert');
  const r = await render('parent');
  expect(texts(r)).toEqual(expect.arrayContaining(PARENT_LINES.map((l) => l.title)));
  expect(texts(r)).toContain('Förbered samtalet ingår i Premium');
  expect(texts(r)).not.toContain('📝 Förbered samtalet');
  await ReactTestRenderer.act(() => byLabel(r, 'Ring Föräldralinjen (Mind)').props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa Föräldralinjen (Mind)?', expect.any(String), expect.any(Array));
  await ReactTestRenderer.act(() => r.unmount());
});

test('Förbered samtalet sparas och raderas lokalt (Premium)', async () => {
  mockTier = 'premium';
  const r = await render('parent');
  await ReactTestRenderer.act(() => r.root.findAll((n) => n.props.accessibilityLabel === 'Det här har jag märkt' && typeof n.props.onChangeText === 'function')[0].props.onChangeText('Sover dåligt sedan i höstas'));
  await ReactTestRenderer.act(async () => byText(r, 'Spara').props.onPress());
  expect(JSON.parse((await AsyncStorage.getItem('parentPrep:p1'))!)).toEqual({ noticed: 'Sover dåligt sedan i höstas', say: '', support: '' });
  expect(texts(r)).toContain('Sparat på telefonen.');
  await ReactTestRenderer.act(async () => byText(r, 'Radera').props.onPress());
  expect(await AsyncStorage.getItem('parentPrep:p1')).toBeNull();
  await ReactTestRenderer.act(() => r.unmount());
});

test('länkar till barnens skärm och till källorna', async () => {
  const navigate = jest.fn();
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render(undefined, navigate);
  await ReactTestRenderer.act(() => byText(r, 'Stöd för barn och unga').props.onPress());
  expect(navigate).toHaveBeenCalledWith('Child Support');
  await ReactTestRenderer.act(() => byLabel(r, `Öppna ${PARENT_SOURCES[0].title}`).props.onPress());
  expect(openSpy).toHaveBeenCalledWith(expect.stringContaining('1177.se'));
  await ReactTestRenderer.act(() => r.unmount());
});
