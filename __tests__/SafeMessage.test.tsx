/**
 * @format
 */

import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SafeMessageScreen from '../src/screens/SafeMessageScreen';
import { groupSmsUrl, normalizeSafe, safeText, sendable } from '../src/data/safeMessage';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { ALWAYS_FREE } from '../src/access/tiers';

jest.useFakeTimers();

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && (typeof n.props.onPress === 'function' || typeof n.props.onChangeText === 'function'))[0];
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('meddelandet, med och utan plats', () => {
  expect(safeText()).toBe('Jag är i säkerhet. /Skickat från REDO');
  expect(safeText({ latitude: 1, longitude: 2, link: 'https://karta' })).toBe('Jag är i säkerhet. Här är jag: https://karta /Skickat från REDO');
});

test('sms till flera mottagare på Android och iOS', () => {
  expect(groupSmsUrl(['070-123 45 67', '+46 70 765 43 21'], 'Hej då', 'android')).toBe('sms:0701234567,+46707654321?body=Hej%20d%C3%A5');
  expect(groupSmsUrl(['0701234567', '0707654321'], 'Hej', 'ios')).toBe('sms:/open?addresses=0701234567,0707654321&body=Hej');
});

test('sparad data rensas, högst fem mottagare, alltid gratis och lokalt', () => {
  const many = Array.from({ length: 8 }, (_, i) => ({ name: `P${i}`, phone: `07000000${i}` }));
  const s = normalizeSafe({ recipients: [{ name: '', phone: '' }, ...many, 'skräp'], includePosition: 'ja' });
  expect(s.recipients).toHaveLength(5);
  expect(s.includePosition).toBe(false);
  expect(sendable({ recipients: [{ name: 'Utan nummer', phone: '' }, { name: 'A', phone: '070 1' }], includePosition: false })).toHaveLength(1);
  expect(LOCAL_PREFIXES).toContain('safeMessage:');
  expect(ALWAYS_FREE).toContain('Safe Message');
});

test('skärmen: förslag från familjens krisplan, sparas lokalt och öppnar sms-appen', async () => {
  await AsyncStorage.setItem('familyPlan:guest', JSON.stringify({ contacts: [{ name: 'Mamma', phone: '070-111 22 33' }] }));
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const navigate = jest.fn();
  let r!: ReactTestRenderer.ReactTestRenderer;
  const props = { navigation: { navigate }, route: { key: 'k', name: 'Safe Message' } } as unknown as React.ComponentProps<typeof SafeMessageScreen>;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<SafeMessageScreen {...props} />);
  });
  expect(texts(r)).toContain('Lägg till minst en person');

  await ReactTestRenderer.act(async () => byLabel(r, 'Lägg till Mamma').props.onPress());
  expect(JSON.parse((await AsyncStorage.getItem('safeMessage:guest'))!).recipients).toEqual([{ name: 'Mamma', phone: '070-111 22 33' }]);
  expect(texts(r)).toContain('Skicka till 1 person');

  await ReactTestRenderer.act(async () => byText(r, 'Skicka till 1 person').props.onPress());
  expect(openSpy).toHaveBeenCalledWith(expect.stringMatching(/^sms:.*0701112233.*body=Jag%20%C3%A4r%20i%20s%C3%A4kerhet\./));
  await ReactTestRenderer.act(() => r.unmount());
});
