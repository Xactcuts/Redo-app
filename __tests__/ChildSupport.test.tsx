/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setDoc } from 'firebase/firestore';
import ChildSupportScreen from '../src/screens/ChildSupportScreen';

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: { uid: 'kid-uid' }, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const navigation = { navigate: jest.fn() } as any;
const routeFor = (tab?: 'call' | 'chat' | 'net' | 'plan') => ({ key: 'x', name: 'Child Support', params: tab ? { tab } : undefined }) as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string, i = 0) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[i];

async function render(tab?: 'call' | 'chat' | 'net' | 'plan') {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<ChildSupportScreen navigation={navigation} route={routeFor(tab)} />);
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('Ring-fliken: BRIS frågar innan samtal, och barnvänlig text finns', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert');
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();

  expect(texts(r)).toEqual(expect.arrayContaining(['Du är viktig 💛', 'BRIS', 'Vad händer när jag ringer BRIS?']));
  await ReactTestRenderer.act(() => byLabel(r, 'Ring BRIS').props.onPress());
  expect(openSpy).not.toHaveBeenCalled();
  alertSpy.mock.calls[0][2]!.find((b) => b.text === 'Ring')!.onPress!();
  expect(openSpy).toHaveBeenCalledWith('tel:116111');
  await ReactTestRenderer.act(() => r.unmount());
});

test('Chatta-fliken öppnar chattjänster', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, '💬 Chatta').props.onPress());
  expect(texts(r)).toEqual(expect.arrayContaining(['BRIS chatt', 'Livslinjen (Mind)', 'Tjej- och ungdomsjourer', 'Killar.se', 'UMO']));
  await ReactTestRenderer.act(() => byLabel(r, 'Öppna webbplatsen för Killar.se').props.onPress());
  expect(openSpy).toHaveBeenCalledWith('https://killar.se');
  await ReactTestRenderer.act(() => r.unmount());
});

test('trygghetsplanen: skapa, spara och ringa en vuxen', async () => {
  const r = await render('plan');
  await ReactTestRenderer.act(() => byText(r, 'Gör min plan').props.onPress());

  const inputs = () => r.root.findAll((n) => typeof n.props.onChangeText === 'function' && typeof n.type !== 'string');
  const feelBetter = inputs().find((n) => String(n.props.placeholder).includes('gosedjuret'))!;
  await ReactTestRenderer.act(() => feelBetter.props.onChangeText('Rita'));
  await ReactTestRenderer.act(() => byLabel(r, 'Lägg till', 1).props.onPress());

  await ReactTestRenderer.act(() => inputs().find((n) => String(n.props.placeholder).includes('skolkuratorn'))!.props.onChangeText('Mormor'));
  await ReactTestRenderer.act(() => inputs().find((n) => n.props.placeholder === 'Telefonnummer')!.props.onChangeText('070 111 22 33'));
  await ReactTestRenderer.act(() => byLabel(r, 'Lägg till kontakt').props.onPress());

  await ReactTestRenderer.act(async () => {
    await byText(r, 'Spara min plan').props.onPress();
  });
  expect(setDoc).toHaveBeenCalledWith(undefined, expect.objectContaining({ feelBetter: ['Rita'], adults: [{ name: 'Mormor', phone: '070 111 22 33' }] }));
  expect(JSON.parse((await AsyncStorage.getItem('childPlan:kid-uid'))!).feelBetter).toEqual(['Rita']);
  expect(texts(r)).toEqual(expect.arrayContaining(['Din plan är sparad. Bra jobbat! ⭐', '• Rita', 'Mormor']));

  const alertSpy = jest.spyOn(Alert, 'alert');
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await ReactTestRenderer.act(() => byLabel(r, 'Ring Mormor').props.onPress());
  alertSpy.mock.calls[0][2]!.find((b) => b.text === 'Ring')!.onPress!();
  expect(openSpy).toHaveBeenCalledWith('tel:0701112233');
  await ReactTestRenderer.act(() => r.unmount());
});

test('Nätet-fliken: spara, blockera, berätta – och att det aldrig är barnets fel', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert');
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, '🛡️ Nätet').props.onPress());
  expect(texts(r)).toEqual(expect.arrayContaining(['Om någon är elak mot dig på nätet', 'Om någon beter sig konstigt mot dig', 'Sluta svara', 'Spara', 'Blockera', 'Berätta', 'Anmäl']));
  expect(texts(r).some((t) => t.startsWith('Det är aldrig ditt fel'))).toBe(true);
  await ReactTestRenderer.act(() => byLabel(r, 'Ring BRIS 116 111').props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa BRIS?', expect.any(String), expect.any(Array));
  await ReactTestRenderer.act(() => r.unmount());
});

test('vuxna hittar vidare till Barn i kris – för vuxna', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Är du vuxen och orolig för ett barn?').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Parent Support');
  await ReactTestRenderer.act(() => r.unmount());
});
