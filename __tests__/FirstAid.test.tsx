/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FirstAidScreen from '../src/screens/FirstAidScreen';
import { BODY_GUIDES, QUIZ } from '../src/data/firstAid';

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: { uid: 'u1' }, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const navigation = { navigate: jest.fn() } as any;
const route = { key: 'x', name: 'First Aid' } as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<FirstAidScreen navigation={navigation} route={route} />);
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('varje quizfråga har exakt ett bästa svar', () => {
  for (const q of QUIZ) expect(q.options.filter((o) => o.best)).toHaveLength(1);
});

test('guiderna visar numrerade steg och 112 finns överst', async () => {
  const r = await render();
  expect(texts(r)).toContain('Akut fara? Ring 112 först');
  expect(texts(r).some((t) => t.startsWith('Närma dig'))).toBe(true); // första guiden öppen
  await ReactTestRenderer.act(() => byText(r, 'Grundläggande första hjälpen och HLR').props.onPress());
  expect(texts(r).some((t) => t.includes('100–120 gånger per minut'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});

test('övningen ger återkoppling och räknar bästa svar', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Övningar').props.onPress());
  for (let i = 0; i < QUIZ.length; i++) {
    const best = QUIZ[i].options.find((o) => o.best)!;
    await ReactTestRenderer.act(() => byLabel(r, best.text).props.onPress());
    expect(texts(r)).toContain(best.why);
    await ReactTestRenderer.act(() => byText(r, i === QUIZ.length - 1 ? 'Se resultat' : 'Nästa situation').props.onPress());
  }
  expect(texts(r)).toContain(`Du valde det bästa svaret ${QUIZ.length} av ${QUIZ.length} gånger`);
  await ReactTestRenderer.act(() => r.unmount());
});

test('checklistan "Var förberedd" sparas på telefonen', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Listor').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Lär mig stabilt sidoläge').props.onPress());
  expect(texts(r)).toContain('1/6');
  await ReactTestRenderer.act(async () => {});
  expect(JSON.parse((await AsyncStorage.getItem('firstAidChecklist:prepare:u1'))!)).toEqual([2]);
  await ReactTestRenderer.act(() => r.unmount());
});

test('videofliken öppnar HLR-rådet', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Videor').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Öppna HLR-rådet').props.onPress());
  expect(openSpy).toHaveBeenCalledWith('https://www.hlr.nu');
  await ReactTestRenderer.act(() => r.unmount());
});

test('fliken Kroppen: elva guider med källa, AKUT-test och nummer som frågar innan samtal', async () => {
  expect(BODY_GUIDES).toHaveLength(11);
  for (const g of BODY_GUIDES) {
    expect(g.source).toBeTruthy();
    expect(g.calls?.length).toBeGreaterThan(0);
  }
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<FirstAidScreen navigation={navigation} route={{ ...route, params: { tab: 'body' } }} />);
  });
  await ReactTestRenderer.act(() => byText(r, 'Stroke – gör AKUT-testet').props.onPress());
  expect(texts(r).some((t) => t.startsWith('A – Ansikte'))).toBe(true);
  expect(texts(r)).toContain('Källa: 1177 – Stroke');
  await ReactTestRenderer.act(() => byLabel(r, 'Ring 112').props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa 112?', expect.any(String), expect.any(Array));

  await ReactTestRenderer.act(() => byText(r, 'Förgiftning').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Ring Giftinformationscentralen').props.onPress());
  const buttons = alertSpy.mock.calls[1][2]!;
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  buttons.find((b) => b.text === 'Ring')!.onPress!();
  expect(openSpy).toHaveBeenCalledWith('tel:0104566700');

  await ReactTestRenderer.act(() => byText(r, 'Hjärtinfarkt').props.onPress());
  await ReactTestRenderer.act(() => byText(r, '❤️ HLR i appen').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('CPR');
  await ReactTestRenderer.act(() => r.unmount());
});

test('guiden om självmordstankar länkar till Hjälp någon annan', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Om någon har självmordstankar').props.onPress());
  await ReactTestRenderer.act(() => byText(r, '🤝 Mer om hur du hjälper någon annan').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Help Someone');
  await ReactTestRenderer.act(() => r.unmount());
});
