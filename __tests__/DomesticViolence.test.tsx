/**
 * @format
 */

import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DomesticViolenceScreen from '../src/screens/DomesticViolenceScreen';
import DvHiddenSwitch from '../src/components/DvHiddenSwitch';
import { DV_LINES, DV_PLAN_FIELDS, loadDvHidden, normalizeDvPlan } from '../src/data/domesticViolence';
import { VIOLENCE_LINES } from '../src/data/support';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { ALWAYS_FREE, MODULE_TIER } from '../src/access/tiers';
import { TOOL_GROUPS } from '../src/screens/HomeScreen';

jest.useFakeTimers();

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);
const tab = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => n.props.accessibilityRole === 'tab' && typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && (typeof n.props.onPress === 'function' || typeof n.props.onChangeText === 'function' || typeof n.props.onValueChange === 'function'))[0];

const render = async () => {
  const navigation = { navigate: jest.fn(), reset: jest.fn() };
  const props = { navigation, route: { key: 'k', name: 'Domestic Violence' } } as unknown as React.ComponentProps<typeof DomesticViolenceScreen>;
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<DomesticViolenceScreen {...props} />);
  });
  return { r, navigation };
};

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('alltid gratis, i Relationer, planen bara lokalt och rätt nummer till Kvinnofridslinjen', () => {
  expect(MODULE_TIER['Domestic Violence']).toBe('free');
  expect(ALWAYS_FREE).toContain('Domestic Violence');
  expect(LOCAL_PREFIXES).toContain('dvPlan:');
  expect(TOOL_GROUPS.find((g) => g.title === 'Relationer')!.tools.map((t) => t.route)).toContain('Domestic Violence');
  for (const lines of [DV_LINES, VIOLENCE_LINES]) expect(lines.find((l) => l.title === 'Kvinnofridslinjen')!.tel).toBe('116016');
  expect(normalizeDvPlan({ safePlace: 'Mormor', codeWord: 5 })).toEqual(expect.objectContaining({ safePlace: 'Mormor', codeWord: '' }));
});

test('Lämna snabbt nollställer historiken till startsidan', async () => {
  const { r, navigation } = await render();
  await ReactTestRenderer.act(async () => byLabel(r, 'Lämna snabbt – gå till startsidan').props.onPress());
  expect(navigation.reset).toHaveBeenCalledWith({ index: 0, routes: [{ name: 'Home' }] });
});

test('säkerhetsplanen sparas lokalt och kan raderas med ett tryck', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const { r } = await render();
  await ReactTestRenderer.act(async () => tab(r, 'Säkerhetsplan').props.onPress());
  await ReactTestRenderer.act(async () => byLabel(r, DV_PLAN_FIELDS[0].title).props.onChangeText('Hos mormor'));
  expect(JSON.parse((await AsyncStorage.getItem('dvPlan:guest'))!).safePlace).toBe('Hos mormor');

  await ReactTestRenderer.act(async () => byLabel(r, 'Radera säkerhetsplanen').props.onPress());
  const erase = (alertSpy.mock.calls[0][2] as { text: string; onPress?: () => void }[]).find((b) => b.text === 'Radera')!;
  await ReactTestRenderer.act(async () => erase.onPress!());
  expect(await AsyncStorage.getItem('dvPlan:guest')).toBeNull();
  expect(byLabel(r, 'Radera säkerhetsplanen')).toBeUndefined();
});

test('hjälpfliken visar stödlinjerna och diskret läge sparas', async () => {
  const { r } = await render();
  await ReactTestRenderer.act(async () => tab(r, 'Hjälp').props.onPress());
  expect(texts(r)).toContain('Kvinnofridslinjen');

  let s!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    s = ReactTestRenderer.create(<DvHiddenSwitch />);
  });
  await ReactTestRenderer.act(async () => byLabel(s, 'Dölj Våld i nära relationer från startsidan').props.onValueChange(true));
  expect(await loadDvHidden()).toBe(true);
});
