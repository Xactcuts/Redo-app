/**
 * @format
 */

import React from 'react';
import { Linking, Platform } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CrisisResourcesScreen from '../src/screens/CrisisResourcesScreen';
import { smsUrl } from '../src/components/CrisisContent';

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: { uid: 'test-uid' }, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const navigation = { navigate: jest.fn() } as any;
const route = { key: 'x', name: 'Crisis Resources' } as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
// Första träffen – SOS-valen ligger överst, före stödlinjelistan.
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<CrisisResourcesScreen navigation={navigation} route={route} />);
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('smsUrl bygger rätt länk för Android och iOS', () => {
  expect(smsUrl('070-123 45 67', 'Hej då', 'android')).toBe('sms:0701234567?body=Hej%20d%C3%A5');
  expect(smsUrl('070-123 45 67', 'Hej', 'ios')).toBe('sms:0701234567&body=Hej');
});

test('SOS visar kontakter från säkerhetsplanen och skickar sms', async () => {
  await AsyncStorage.setItem(
    'safetyPlan:test-uid',
    JSON.stringify({ contacts: [{ name: 'Sara', phone: '070-123 45 67' }, { name: 'Utan nummer', phone: '' }], updatedAtMs: 1 }),
  );
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();

  await ReactTestRenderer.act(() => byLabel(r, 'SOS – jag behöver hjälp nu').props.onPress());
  expect(r.root.findAll((n) => n.props.accessibilityLabel === 'Sms:a Utan nummer')).toHaveLength(0);

  await ReactTestRenderer.act(() => byLabel(r, 'Sms:a Sara').props.onPress());
  const url = openSpy.mock.calls[0][0] as string;
  expect(url.startsWith(`sms:0701234567${Platform.OS === 'ios' ? '&' : '?'}body=`)).toBe(true);
  expect(decodeURIComponent(url)).toContain('behöver hjälp');

  await ReactTestRenderer.act(() => byLabel(r, 'Ring Självmordslinjen').props.onPress());
  expect(openSpy).toHaveBeenLastCalledWith('tel:90101');
  await ReactTestRenderer.act(() => r.unmount());
});

test('utan kontakter föreslås säkerhetsplanen; vårdställen och karta finns', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();
  await ReactTestRenderer.act(() => byLabel(r, 'SOS – jag behöver hjälp nu').props.onPress());

  const addLink = r.root.find(
    (n) => typeof n.props.onPress === 'function' &&
      n.findAll((c) => typeof c.props.children === 'string' && c.props.children.startsWith('Lägg till personer')).length > 0,
  );
  await ReactTestRenderer.act(() => addLink.props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Vulnerability', { tab: 'plan' });

  expect(texts(r)).toEqual(expect.arrayContaining(['Psykiatrisk akutmottagning', 'Vårdcentral', 'Ungdomsmottagning']));
  await ReactTestRenderer.act(async () => {
    await byText(r, 'Närmaste akutmottagning').props.onPress();
  });
  expect((openSpy.mock.calls[0][0] as string)).toMatch(/akutmottagning/);
  await ReactTestRenderer.act(() => r.unmount());
});
