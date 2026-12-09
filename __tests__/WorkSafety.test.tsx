/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import WorkSafetyScreen from '../src/screens/WorkSafetyScreen';
import { BRIEF_ITEM_IDS, DEBRIEF_ITEM_IDS, FIVE_STEPS, TOOLS } from '../src/data/workSafety';
import { LOCAL_PREFIXES } from '../src/data/userData';

jest.useFakeTimers();

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const navigation = { navigate: jest.fn() } as any;
const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render(tab?: 'before' | 'after' | 'tools') {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <WorkSafetyScreen navigation={navigation} route={{ key: 'k', name: 'Work Safety', params: tab ? { tab } : undefined } as any} />,
    );
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('datan har fem steg, unika id och prefix som kan rensas', () => {
  expect(FIVE_STEPS).toHaveLength(5);
  expect(new Set(BRIEF_ITEM_IDS).size).toBe(BRIEF_ITEM_IDS.length);
  expect(new Set(DEBRIEF_ITEM_IDS).size).toBe(DEBRIEF_ITEM_IDS.length);
  expect(LOCAL_PREFIXES).toEqual(expect.arrayContaining(['jobBrief:', 'jobDebrief:']));
});

test('fem steg innan: alla ja ger klartecken, nej stoppar', async () => {
  const r = await render();
  expect(texts(r)).toContain('Steg 1 av 5: Stanna upp');

  await ReactTestRenderer.act(() => byText(r, 'Ja').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'Nej / osäker').props.onPress());
  expect(texts(r)).toContain('✋ Börja inte än');
  expect(texts(r).some((t) => t.includes('"Förstå uppgiften" är inte klart'))).toBe(true);

  await ReactTestRenderer.act(() => byText(r, 'Nu är det löst – fortsätt').props.onPress());
  for (let i = 1; i < 5; i++) await ReactTestRenderer.act(() => byText(r, 'Ja').props.onPress());
  expect(texts(r)).toContain('✓ Alla fem steg klara');

  await ReactTestRenderer.act(() => byText(r, 'Börja om').props.onPress());
  expect(texts(r)).toContain('Steg 1 av 5: Stanna upp');
  await ReactTestRenderer.act(() => r.unmount());
});

test('pre-job briefing går att bocka av och sparas lokalt', async () => {
  const r = await render();
  expect(texts(r)).toContain(`0 av ${BRIEF_ITEM_IDS.length} klara`);
  await ReactTestRenderer.act(() => byText(r, 'Riskerna').props.onPress());
  await ReactTestRenderer.act(async () => byLabel(r, 'Kritiska moment – det som inte får gå fel').props.onPress());
  expect(JSON.parse((await AsyncStorage.getItem('jobBrief:guest'))!)).toEqual(['risk1']);
  await ReactTestRenderer.act(() => r.unmount());
});

test('debriefing: fyra frågor, egen checklista och länk till krisstöd', async () => {
  const r = await render('after');
  expect(texts(r)).toEqual(expect.arrayContaining(['Vad skulle hända?', 'Vad hände egentligen?', 'Varför blev det skillnad?', 'Vad tar vi med oss?']));
  expect(texts(r)).toContain(`0 av ${DEBRIEF_ITEM_IDS.length} klara`);
  await ReactTestRenderer.act(() => byText(r, 'Har något allvarligt hänt?').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Crisis Management', { role: 'colleague' });
  await ReactTestRenderer.act(() => r.unmount());
});

test('verktygsfliken visar STAR, trevägskommunikation och felfällor', async () => {
  const r = await render('tools');
  const t = texts(r);
  for (const tool of TOOLS) expect(t).toContain(`${tool.emoji}  ${tool.title}`);
  expect(t).toContain('•  Tidspress och stress');
  await ReactTestRenderer.act(() => r.unmount());
});
