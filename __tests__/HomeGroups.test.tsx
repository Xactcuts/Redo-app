/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TOOL_GROUPS } from '../src/screens/HomeScreen';
import ReadinessCheck from '../src/components/ReadinessCheck';
import { ALWAYS_FREE } from '../src/access/tiers';
import { READINESS_QUESTIONS, readinessMessage, readinessScore } from '../src/data/readiness';
import { LOCAL_PREFIXES } from '../src/data/userData';

jest.useFakeTimers();

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

// Skärmarna som finns i appen – samma sätt som Tiers.test (projektet saknar Node-typer).
const fs = require('fs') as { readFileSync: (file: string, enc: string) => string };
const APP = fs.readFileSync('App.tsx', 'utf8');
const exists = (route: string) => APP.includes(`<Stack.Screen name="${route}"`);

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('grupperna kommer i den beslutade ordningen och med rätt stil', () => {
  expect(TOOL_GROUPS.map((g) => [g.title, g.tone, g.edge])).toEqual([
    ['Akut hjälp', 'sharp', 'dangerLine'],
    ['Må bättre', 'soft', undefined],
    ['Relationer', 'soft', undefined],
    ['Hem och beredskap', 'sharp', 'accent'],
    ['Friluftsliv', 'sharp', 'success'],
    ['Barn och unga', 'soft', undefined],
    ['Arbete och ledarskap', 'sharp', 'info'],
    ['Totalförsvaret', 'sharp', 'accent'],
  ]);
  for (const g of TOOL_GROUPS) expect(g.subtitle.length).toBeGreaterThan(0);
});

test('alla verktyg i TOOL_GROUPS leder till en skärm som finns', () => {
  const routes = TOOL_GROUPS.flatMap((g) => g.tools.map((t) => t.route));
  expect(new Set(routes).size).toBe(routes.length);
  for (const r of routes) expect(exists(r)).toBe(true);
});

test('allt i Akut hjälp är alltid gratis', () => {
  for (const t of TOOL_GROUPS[0].tools) expect(ALWAYS_FREE).toContain(t.route);
});

test('varje fråga i beredskapskollen leder till en skärm som finns', () => {
  expect(READINESS_QUESTIONS).toHaveLength(7);
  for (const q of READINESS_QUESTIONS) expect(exists(q.target.route)).toBe(true);
  expect(LOCAL_PREFIXES).toContain('readiness:');
});

test('resultattexterna följer poängen, utan varningsord', () => {
  expect(readinessMessage(7)).toMatch(/^Starkt/);
  expect(readinessMessage(5)).toMatch(/^En bra grund/);
  expect(readinessMessage(0)).toMatch(/^Du är inte ensam/);
  expect(readinessScore({ water: 'yes', food: 'no', heat: 'yes' })).toBe(2);
});

test('beredskapskollen: svar sparas lokalt, mätaren räknar och "nej" leder vidare', async () => {
  const onOpen = jest.fn();
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<ReadinessCheck onOpen={onOpen} />);
  });
  expect(texts(r)).toContain('0 / 7');
  await ReactTestRenderer.act(() => byText(r, 'Gör beredskapskollen').props.onPress());
  for (const q of READINESS_QUESTIONS.slice(0, 5)) await ReactTestRenderer.act(async () => byLabel(r, `Ja: ${q.text}`).props.onPress());
  await ReactTestRenderer.act(async () => byLabel(r, `Ja: ${READINESS_QUESTIONS[6].text}`).props.onPress());
  await ReactTestRenderer.act(async () => byLabel(r, `Nej: ${READINESS_QUESTIONS[5].text}`).props.onPress());
  expect(texts(r)).toContain('6 / 7');
  expect(texts(r)).toContain(readinessMessage(6));
  expect(JSON.parse((await AsyncStorage.getItem('readiness:guest'))!).cpr).toBe('no');

  await ReactTestRenderer.act(() => byText(r, `${READINESS_QUESTIONS[5].fix} ›`).props.onPress());
  expect(onOpen).toHaveBeenCalledWith({ route: 'CPR' });
  await ReactTestRenderer.act(() => r.unmount());
});

test('Brand i hemmet ligger i Hem och beredskap, och Totalförsvaret samlar lägesbild, signaler och frivilliga', () => {
  const home = TOOL_GROUPS.find((g) => g.title === 'Hem och beredskap')!;
  expect(home.tools.map((t) => t.route)).toContain('Home Fire');
  const defence = TOOL_GROUPS.find((g) => g.title === 'Totalförsvaret')!;
  expect(defence.tools.map((t) => t.route)).toEqual(['Situation', 'Warning Signals', 'Shelter', 'Source Criticism', 'Report Deviation', 'Total Defence', 'Volunteering']);
});

test('vid 7 / 7 leder beredskapskollen vidare till Hitta din roll', async () => {
  await AsyncStorage.setItem('readiness:guest', JSON.stringify(Object.fromEntries(READINESS_QUESTIONS.map((q) => [q.id, 'yes']))));
  const onOpen = jest.fn();
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<ReadinessCheck onOpen={onOpen} />);
  });
  expect(texts(r)).toContain('7 / 7');
  await ReactTestRenderer.act(() => byText(r, 'Du är redo – hitta din roll →').props.onPress());
  expect(onOpen).toHaveBeenCalledWith({ route: 'Volunteering' });
  await ReactTestRenderer.act(() => r.unmount());
});
