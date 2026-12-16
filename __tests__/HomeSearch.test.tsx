/**
 * @format
 */

import React from 'react';
import { AccessibilityInfo, Alert, NativeModules, Platform } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeScreen from '../src/screens/HomeScreen';
import { NO_HITS, SEARCH_LABEL } from '../src/components/HomeSearch';
import { callPrompt } from '../src/components/HelplineList';
import { CLOSED_HINT_SHORT, LINES } from '../src/data/support';
import { DV_HIDDEN_KEY } from '../src/data/domesticViolence';
import { disableKeyboardLearning } from '../src/search/incognitoKeyboard';

jest.useFakeTimers();

let mockTier = 'free';
jest.mock('../src/access/EntitlementContext', () => {
  const { atLeast, hasAccess } = jest.requireActual('../src/access/tiers');
  return {
    useEntitlement: () => ({
      tier: mockTier,
      source: 'dev',
      canOverride: false,
      setDevTier: () => {},
      allows: (need: any) => atLeast(mockTier, need),
      hasAccess: (route: any) => hasAccess(mockTier, route),
    }),
  };
});
jest.mock('@react-navigation/native', () => {
  const { useEffect } = jest.requireActual('react');
  return {
    ...jest.requireActual('@react-navigation/native'),
    useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => true }),
    // Startsidan renderas utan NavigationContainer: fokuseffekten körs som en vanlig effekt.
    useFocusEffect: (cb: () => void | (() => void)) => useEffect(cb, [cb]),
  };
});
jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

type R = ReactTestRenderer.ReactTestRenderer;
const texts = (r: R) => r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: R, label: string) => r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];
const labels = (r: R) => r.root.findAll((n) => typeof n.props.accessibilityLabel === 'string' && typeof n.props.onPress === 'function').map((n) => n.props.accessibilityLabel as string);
const input = (r: R) => r.root.find((n) => n.props.accessibilityLabel === SEARCH_LABEL && typeof n.props.onChangeText === 'function');

let listeners: Record<string, () => void>;
let navigate: jest.Mock;

async function render() {
  listeners = {};
  navigate = jest.fn();
  const navigation = {
    navigate,
    addListener: (ev: string, cb: () => void) => {
      listeners[ev] = cb;
      return () => {};
    },
  };
  let r!: R;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<HomeScreen navigation={navigation as any} route={{ key: 'Home', name: 'Home' } as any} />);
  });
  return r;
}

async function type(r: R, q: string) {
  await ReactTestRenderer.act(async () => input(r).props.onChangeText(q));
}

beforeEach(async () => {
  mockTier = 'free';
  await AsyncStorage.clear();
});

test('sökrutan finns överst och träffarna ersätter resten av startsidan', async () => {
  const r = await render();
  expect(input(r).props.placeholder).toContain('ångest');
  expect(texts(r)).toContain('Hem och beredskap');

  await type(r, 'brand');
  expect(texts(r)).toContain('Brand i hemmet');
  expect(texts(r)).not.toContain('Hem och beredskap');
  expect(texts(r)).not.toContain('Andas med mig');

  await type(r, '');
  expect(texts(r)).toContain('Hem och beredskap');
  await ReactTestRenderer.act(async () => r.unmount());
});

test('ett tryck på en träff öppnar rätt skärm och tömmer sökningen', async () => {
  const r = await render();
  await type(r, 'fästing');
  await ReactTestRenderer.act(async () => byLabel(r, 'Fästingar och TBE, Avsnitt, Väder och natur').props.onPress());
  expect(navigate).toHaveBeenCalledWith('Natural Hazards', { hazard: 'tick' });
  expect(input(r).props.value).toBe('');
  await ReactTestRenderer.act(async () => r.unmount());
});

test('sökningen töms när startsidan lämnas', async () => {
  const r = await render();
  await type(r, 'vatten');
  await ReactTestRenderer.act(async () => listeners.blur());
  expect(input(r).props.value).toBe('');
  await ReactTestRenderer.act(async () => r.unmount());
});

test('krisord visar 112 och Hjälplinjen överst, med samma ringfråga som HelplineList', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const r = await render();
  await type(r, 'vill inte leva');
  const all = labels(r);
  expect(all.indexOf('Ring 112 – akut fara för liv')).toBeGreaterThan(-1);
  expect(all.indexOf('Ring 112 – akut fara för liv')).toBeLessThan(all.indexOf('Ring Hjälplinjen 90 390, dygnet runt'));
  // Krisblocket kommer före alla vanliga träffar.
  expect(all.indexOf('Ring Hjälplinjen 90 390, dygnet runt')).toBeLessThan(all.findIndex((l) => l.includes(', Skärm') || l.includes(', Psykisk ohälsa')));
  expect(texts(r)).toContain('Akut hjälp');

  await ReactTestRenderer.act(async () => byLabel(r, 'Ring Hjälplinjen 90 390, dygnet runt').props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa Hjälplinjen?', callPrompt(LINES.hjalplinjen), expect.any(Array));
  await ReactTestRenderer.act(async () => r.unmount());
  alertSpy.mockRestore();
});

test('en stödlinje i träffarna ringer via ringfrågan, med öppettider', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const r = await render();
  await type(r, 'spes');
  const spes = labels(r).find((l) => l.startsWith('Ring SPES'))!;
  await ReactTestRenderer.act(async () => byLabel(r, spes).props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa SPES?', expect.stringContaining(CLOSED_HINT_SHORT), expect.any(Array));
  expect(navigate).not.toHaveBeenCalled();
  await ReactTestRenderer.act(async () => r.unmount());
  alertSpy.mockRestore();
});

test('Premium-innehåll är märkt på gratisnivån men inte med Premium', async () => {
  let r = await render();
  await type(r, 'familjens krisplan');
  expect(labels(r)).toContain('Familjens krisplan, Skärm, Hem och beredskap · Mötesplats, telefonnummer och vem som hämtar barnen – kräver Premium');
  expect(texts(r)).toContain('🔒 Premium');
  await ReactTestRenderer.act(async () => r.unmount());

  mockTier = 'premium';
  r = await render();
  await type(r, 'familjens krisplan');
  expect(labels(r)).toContain('Familjens krisplan, Skärm, Hem och beredskap · Mötesplats, telefonnummer och vem som hämtar barnen');
  expect(texts(r)).not.toContain('🔒 Premium');
  await ReactTestRenderer.act(async () => r.unmount());
});

test('diskret läge: Våld i nära relationer syns bara på de specifika orden', async () => {
  await AsyncStorage.setItem(DV_HIDDEN_KEY, '1');
  const r = await render();
  await type(r, 'relation');
  expect(texts(r)).not.toContain('Våld i nära relationer');
  await type(r, 'misshandel');
  expect(texts(r)).toContain('Våld i nära relationer');
  expect(texts(r)).toContain('Kvinnofridslinjen');
  // Krisblocket visas som vanligt.
  expect(texts(r)).toContain('Akut hjälp');
  await ReactTestRenderer.act(async () => r.unmount());
});

test('utan träffar visas en lugn hänvisning', async () => {
  const r = await render();
  await type(r, 'xqzxqz');
  expect(texts(r)).toContain(NO_HITS);
  await ReactTestRenderer.act(async () => r.unmount());
});

test('inget sparas och inget skickas när man söker', async () => {
  const r = await render();
  const setItem = jest.spyOn(AsyncStorage, 'setItem');
  const fetchSpy = jest.fn();
  (globalThis as any).fetch = fetchSpy;
  await type(r, 'våld');
  await type(r, 'vatten');
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(setItem).not.toHaveBeenCalled();
  expect(fetchSpy).not.toHaveBeenCalled();
  setItem.mockRestore();
  await ReactTestRenderer.act(async () => r.unmount());
});

test('skärmläsaren får höra antalet träffar', async () => {
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  const r = await render();
  await type(r, 'vill inte leva');
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(600);
  });
  expect(announce).toHaveBeenLastCalledWith(expect.stringMatching(/^Akut hjälp visas överst\. \d+ träff/));
  expect(input(r).props.accessibilityHint).toContain('ångest');
  await ReactTestRenderer.act(async () => r.unmount());
  announce.mockRestore();
});

test('sökrutan stänger av rättstavning, förslag och autofyll', async () => {
  const r = await render();
  expect(input(r).props).toMatchObject({ autoCorrect: false, spellCheck: false, autoComplete: 'off', importantForAutofill: 'no' });
  await ReactTestRenderer.act(async () => r.unmount());
});

test('tangentbordets inlärning stängs av via den egna Android-modulen', () => {
  const apply = jest.fn();
  const os = Platform.OS;
  NativeModules.IncognitoKeyboard = { apply };
  Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
  const rn = require('react-native');
  const spy = jest.spyOn(rn, 'findNodeHandle').mockReturnValue(42);
  disableKeyboardLearning({});
  expect(apply).toHaveBeenCalledWith(42);
  // Ingen modul (iPhone eller äldre bygge): inget händer.
  apply.mockClear();
  Object.defineProperty(Platform, 'OS', { value: 'ios', configurable: true });
  disableKeyboardLearning({});
  expect(apply).not.toHaveBeenCalled();
  spy.mockRestore();
  delete NativeModules.IncognitoKeyboard;
  Object.defineProperty(Platform, 'OS', { value: os, configurable: true });
});
