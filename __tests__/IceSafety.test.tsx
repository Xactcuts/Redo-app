/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import IceSafetyScreen from '../src/screens/IceSafetyScreen';
import { HELP_SOMEONE, ICE_RULES, IF_YOU_FALL } from '../src/data/iceSafety';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { FEATURE_TIER, MODULE_TIER } from '../src/access/tiers';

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
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

jest.useFakeTimers();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);

async function render(tab: 'ice' | 'gear' | 'fall' | 'help') {
  let r!: ReactTestRenderer.ReactTestRenderer;
  const props = { navigation: { navigate: jest.fn() }, route: { key: 'k', name: 'Ice Safety', params: { tab } } } as unknown as React.ComponentProps<typeof IceSafetyScreen>;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<IceSafetyScreen {...props} />);
  });
  return r;
}

beforeEach(async () => {
  mockTier = 'free';
  await AsyncStorage.clear();
});

test('skärmen är gratis att öppna, Isen och Utrustning kräver Premium, och checklistan sparas lokalt', () => {
  expect(MODULE_TIER['Ice Safety']).toBe('free');
  expect(FEATURE_TIER.iceSafety).toBe('premium');
  expect(LOCAL_PREFIXES).toContain('iceSafety:');
  expect(ICE_RULES).toContain('Kärnis ska vara minst 10 cm tjock.');
});

test('livräddande råd är gratis: Om du går igenom och Hjälpa någon', async () => {
  let r = await render('fall');
  for (const s of IF_YOU_FALL) expect(texts(r)).toContain(s.title);
  await ReactTestRenderer.act(() => r.unmount());
  r = await render('help');
  expect(texts(r)).toContain(HELP_SOMEONE[0]);
  await ReactTestRenderer.act(() => r.unmount());
});

test('Isen är låst på gratisnivån och öppen med Premium', async () => {
  let r = await render('ice');
  expect(texts(r)).not.toContain('Grundreglerna');
  await ReactTestRenderer.act(() => r.unmount());
  mockTier = 'premium';
  r = await render('ice');
  expect(texts(r)).toContain('Grundreglerna');
  await ReactTestRenderer.act(() => r.unmount());
});
