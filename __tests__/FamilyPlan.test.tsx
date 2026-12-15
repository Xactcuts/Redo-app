/**
 * @format
 */

import React from 'react';
import { Share } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FamilyPlanScreen from '../src/screens/FamilyPlanScreen';
import { EMPTY_PLAN, planToText } from '../src/data/familyPlan';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { MODULE_TIER } from '../src/access/tiers';

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: { uid: 'fam' }, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];
const input = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onChangeText === 'function')[0];

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('Premium (beslut 2026-12-15) och eget prefix', () => {
  expect(MODULE_TIER['Family Plan']).toBe('premium');
  expect(LOCAL_PREFIXES).toContain('familyPlan:');
});

test('planen som text tar med det ifyllda och hoppar över tomt', () => {
  const t = planToText({
    ...EMPTY_PLAN,
    meetNear: 'Lekplatsen',
    children: [{ name: 'Elsa', place: 'Björkskolan', pickup: 'pappa', backup: 'mormor' }],
    contacts: [{ name: 'Mormor', phone: '070-111 22 33' }],
  });
  expect(t).toContain('Mötesplats nära hemmet: Lekplatsen');
  expect(t).toContain('- Elsa – på Björkskolan, hämtas av pappa, annars mormor');
  expect(t).toContain('- Mormor: 070-111 22 33');
  expect(t).not.toContain('Husdjur');
  expect(t).toContain('ring 112');
});

test('fyll i, spara lokalt och dela med familjen', async () => {
  const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as any);
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<FamilyPlanScreen navigation={{ navigate: jest.fn() } as any} route={{ key: 'k', name: 'Family Plan' } as any} />);
  });
  await ReactTestRenderer.act(() => input(r, '📍 Mötesplats nära hemmet').props.onChangeText('Lekplatsen'));
  await ReactTestRenderer.act(() => byText(r, '+ Lägg till barn').props.onPress());
  await ReactTestRenderer.act(() => input(r, 'Barn 1, namn').props.onChangeText('Elsa'));
  await ReactTestRenderer.act(() => input(r, 'Barn 1, hämtas av').props.onChangeText('pappa'));
  await ReactTestRenderer.act(async () => byText(r, 'Spara planen').props.onPress());
  expect(texts(r)).toContain('Planen är sparad på telefonen.');
  expect(JSON.parse((await AsyncStorage.getItem('familyPlan:fam'))!)).toEqual(
    expect.objectContaining({ meetNear: 'Lekplatsen', children: [{ name: 'Elsa', place: '', pickup: 'pappa', backup: '' }] }),
  );

  await ReactTestRenderer.act(() => byText(r, 'Dela planen med familjen').props.onPress());
  expect(shareSpy).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringContaining('- Elsa – hämtas av pappa') }));
  await ReactTestRenderer.act(() => r.unmount());
});
