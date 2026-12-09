/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setDoc } from 'firebase/firestore';
import IceCardScreen from '../src/screens/IceCardScreen';
import { normalize } from '../src/data/iceCard';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { ALWAYS_FREE } from '../src/access/tiers';

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];
const input = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onChangeText === 'function')[0];

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<IceCardScreen navigation={{ navigate: jest.fn() } as any} route={{ key: 'k', name: 'ICE Card' } as any} />);
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('alltid gratis, eget prefix och tål trasig data', () => {
  expect(ALWAYS_FREE).toContain('ICE Card');
  expect(LOCAL_PREFIXES).toContain('iceCard:');
  expect(normalize({ name: 5, contacts: [{ name: 'A' }, {}, null] })).toEqual(
    expect.objectContaining({ name: '', contacts: [{ name: 'A', relation: '', phone: '' }] }),
  );
});

test('fyll i, spara bara på telefonen, visa i helskärm och ring en anhörig', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => input(r, 'Namn').props.onChangeText('Kim Andersson'));
  await ReactTestRenderer.act(() => input(r, 'Allergier').props.onChangeText('Penicillin'));
  await ReactTestRenderer.act(() => r.root.findByProps({ accessibilityLabel: 'Blodgrupp O+' }).props.onPress());
  await ReactTestRenderer.act(() => byText(r, '+ Lägg till anhörig').props.onPress());
  await ReactTestRenderer.act(() => input(r, 'Anhörig 1, namn').props.onChangeText('Alex'));
  await ReactTestRenderer.act(() => input(r, 'Anhörig 1, relation').props.onChangeText('sambo'));
  await ReactTestRenderer.act(() => input(r, 'Anhörig 1, telefon').props.onChangeText('070-123 45 67'));
  await ReactTestRenderer.act(async () => byText(r, 'Spara nödkortet').props.onPress());

  expect(texts(r)).toContain('Nödkortet är sparat på telefonen.');
  const saved = JSON.parse((await AsyncStorage.getItem('iceCard:guest'))!);
  expect(saved).toEqual(expect.objectContaining({ name: 'Kim Andersson', allergies: 'Penicillin', bloodType: 'O+' }));
  expect(setDoc).not.toHaveBeenCalled(); // hälsodata lämnar aldrig telefonen

  await ReactTestRenderer.act(() => byText(r, 'Visa för räddningspersonal').props.onPress());
  expect(texts(r)).toEqual(expect.arrayContaining(['NÖDKORT · ICE', 'ALLERGIER', 'Penicillin', 'Alex (sambo) 070-123 45 67']));
  await ReactTestRenderer.act(() => byText(r, 'Stäng').props.onPress());

  const alertSpy = jest.spyOn(Alert, 'alert');
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await ReactTestRenderer.act(() => r.root.findByProps({ accessibilityLabel: 'Ring Alex' }).props.onPress());
  alertSpy.mock.calls[0][2]!.find((b) => b.text === 'Ring')!.onPress!();
  expect(openSpy).toHaveBeenCalledWith('tel:0701234567');
  await ReactTestRenderer.act(() => r.unmount());
});

test('ett sparat kort visas direkt och kan tas bort', async () => {
  await AsyncStorage.setItem('iceCard:guest', JSON.stringify({ name: 'Kim', medications: 'Insulin' }));
  const r = await render();
  expect(texts(r)).toEqual(expect.arrayContaining(['Kim', 'Insulin', 'Visa för räddningspersonal']));
  const alertSpy = jest.spyOn(Alert, 'alert');
  await ReactTestRenderer.act(() => byText(r, 'Ta bort').props.onPress());
  await ReactTestRenderer.act(async () => alertSpy.mock.calls[0][2]!.find((b) => b.text === 'Ta bort')!.onPress!());
  expect(await AsyncStorage.getItem('iceCard:guest')).toBeNull();
  expect(texts(r)).toContain('Spara nödkortet');
  await ReactTestRenderer.act(() => r.unmount());
});
