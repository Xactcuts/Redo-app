/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeFireScreen from '../src/screens/HomeFireScreen';
import { FIRE_CHECKLIST, IF_FIRE, STOVE_FIRE } from '../src/data/homeFire';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { ALWAYS_FREE } from '../src/access/tiers';

jest.useFakeTimers();

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);
const tab = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => n.props.accessibilityRole === 'tab' && typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);

const navigate = jest.fn();

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  const props = { navigation: { navigate }, route: { key: 'k', name: 'Home Fire' } } as unknown as React.ComponentProps<typeof HomeFireScreen>;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<HomeFireScreen {...props} />);
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('alltid gratis, och checklistan sparas lokalt', () => {
  expect(ALWAYS_FREE).toContain('Home Fire');
  expect(LOCAL_PREFIXES).toContain('homeFire:');
  expect(IF_FIRE).toHaveLength(4);
});

test('om det brinner: fyra steg i rätt ordning och stekpannebranden', async () => {
  const r = await render();
  const t = texts(r);
  const order = ['Rädda', 'Varna', 'Larma', 'Släck'].map((s) => t.indexOf(s));
  expect(order.every((i) => i >= 0)).toBe(true);
  expect([...order].sort((a, b) => a - b)).toEqual(order);
  expect(t).toContain(STOVE_FIRE);
  await ReactTestRenderer.act(() => r.unmount());
});

test('förebygg visar checklistan och utrymning länkar till familjens krisplan', async () => {
  const r = await render();
  await ReactTestRenderer.act(async () => tab(r, 'Förebygg').props.onPress());
  expect(texts(r)).toContain(FIRE_CHECKLIST[0]);
  await ReactTestRenderer.act(async () => tab(r, 'Utrymning').props.onPress());
  const link = r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === 'Skriv in återsamlingsplatsen').length > 0);
  await ReactTestRenderer.act(async () => link.props.onPress());
  expect(navigate).toHaveBeenCalledWith('Family Plan');
  await ReactTestRenderer.act(() => r.unmount());
});
