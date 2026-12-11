/**
 * @format
 */

import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SafeCircleScreen from '../src/screens/SafeCircleScreen';
import { callMeText, normalizeCircle, reachable } from '../src/data/safeCircle';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { ALWAYS_FREE, MODULE_TIER } from '../src/access/tiers';
import { TOOL_GROUPS } from '../src/screens/HomeScreen';

jest.useFakeTimers();

// SafeButton laddar sina mottagare vid fokus – i testet räcker det att den renderas.
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: jest.fn(),
}));

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('Premium, i Relationer, sparas lokalt – och Jag är i säkerhet är fortfarande gratis', () => {
  expect(MODULE_TIER['Safe Circle']).toBe('premium');
  expect(ALWAYS_FREE).not.toContain('Safe Circle');
  expect(ALWAYS_FREE).toContain('Safe Message');
  expect(LOCAL_PREFIXES).toContain('safeCircle:');
  expect(TOOL_GROUPS.find((g) => g.title === 'Relationer')!.tools[0].route).toBe('Safe Circle');
});

test('meddelandet och rensning av sparad data', () => {
  expect(callMeText()).toBe('Kan du ringa mig? /Skickat från REDO');
  expect(callMeText({ link: 'https://karta' })).toBe('Kan du ringa mig? Här är jag: https://karta /Skickat från REDO');
  const many = Array.from({ length: 7 }, (_, i) => ({ name: `P${i}`, phone: `07000000${i}` }));
  const s = normalizeCircle({ people: [{ name: '', phone: '' }, ...many], includePosition: 1 });
  expect(s.people).toHaveLength(5);
  expect(s.includePosition).toBe(false);
  expect(reachable({ people: [{ name: 'A', phone: '' }, { name: 'B', phone: '070 123' }], includePosition: false })).toHaveLength(1);
});

test('lägg till från familjens krisplan, be om samtal och ring', async () => {
  await AsyncStorage.setItem('familyPlan:guest', JSON.stringify({ contacts: [{ name: 'Mamma', phone: '070-111 22 33' }] }));
  await AsyncStorage.setItem('safeMessage:guest', JSON.stringify({ recipients: [{ name: 'Mamma igen', phone: '0701112233' }, { name: 'Pappa', phone: '070-444 55 66' }] }));
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const props = { navigation: { navigate: jest.fn() }, route: { key: 'k', name: 'Safe Circle' } } as unknown as React.ComponentProps<typeof SafeCircleScreen>;
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<SafeCircleScreen {...props} />);
  });
  // Tom krets: redigeringsläget öppnas direkt, förslagen utan dubbletter.
  expect(texts(r)).toContain('Vilka finns i din krets?');
  expect(byLabel(r, 'Lägg till Mamma igen')).toBeUndefined();

  await ReactTestRenderer.act(async () => byLabel(r, 'Lägg till Mamma').props.onPress());
  await ReactTestRenderer.act(async () => byLabel(r, 'Lägg till Pappa').props.onPress());
  expect(JSON.parse((await AsyncStorage.getItem('safeCircle:guest'))!).people).toHaveLength(2);
  await ReactTestRenderer.act(async () => byText(r, 'Klar').props.onPress());

  await ReactTestRenderer.act(async () => byLabel(r, 'Be Mamma att ringa dig').props.onPress());
  expect(openSpy).toHaveBeenLastCalledWith(expect.stringMatching(/^sms:.*0701112233.*body=Kan%20du%20ringa%20mig%3F/));

  await ReactTestRenderer.act(async () => byLabel(r, 'Be alla 2 i kretsen att ringa dig').props.onPress());
  expect(openSpy).toHaveBeenLastCalledWith(expect.stringMatching(/0701112233,0704445566/));
  await ReactTestRenderer.act(() => r.unmount());
});
