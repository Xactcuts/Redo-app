/**
 * @format
 */

import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CPRScreen from '../src/screens/CPRScreen';
import { CPR_QUIZ, bpmFromTaps, tempoFeedback } from '../src/data/cpr';

jest.useFakeTimers();

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: { uid: 'u1' }, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<CPRScreen />);
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('takt räknas från tryck och ger rätt återkoppling', () => {
  const at = (ms: number, n: number) => Array.from({ length: n }, (_, i) => i * ms);
  expect(bpmFromTaps([0, 500])).toBeNull();
  expect(bpmFromTaps(at(545, 9))).toBe(110);
  expect(tempoFeedback(110)).toBe('110 per minut – perfekt takt!');
  expect(tempoFeedback(80)).toContain('snabbare');
  expect(tempoFeedback(140)).toContain('långsammare');
});

test('takthållaren räknar till 30 och ber om inblåsningar', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Öva').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'Starta takthållaren').props.onPress());
  await ReactTestRenderer.act(() => jest.advanceTimersByTime(545 * 10));
  expect(texts(r)).toContain('10');
  await ReactTestRenderer.act(() => jest.advanceTimersByTime(545 * 20));
  expect(texts(r)).toContain('Ge 2 inblåsningar');
  expect(texts(r)).toContain('1 omgång klara');
  await ReactTestRenderer.act(() => byText(r, 'Stoppa').props.onPress());
  await ReactTestRenderer.act(() => r.unmount());
});

test('kunskapstestet: alla rätt ger märke som sparas, med tydlig text om att det inte är ett intyg', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Testa dig').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'Starta testet').props.onPress());
  for (let i = 0; i < CPR_QUIZ.length; i++) {
    const q = CPR_QUIZ[i];
    await ReactTestRenderer.act(() => byLabel(r, q.options[q.answer]).props.onPress());
    await ReactTestRenderer.act(() => byText(r, i === CPR_QUIZ.length - 1 ? 'Se resultat' : 'Nästa fråga').props.onPress());
  }
  const t = texts(r);
  expect(t).toContain(`${CPR_QUIZ.length} av ${CPR_QUIZ.length} rätt`);
  expect(t).toContain('HLR-kunskap: Klarat!');
  expect(t.some((x) => x.includes('inte ett officiellt HLR-intyg'))).toBe(true);
  await ReactTestRenderer.act(async () => {});
  expect(JSON.parse((await AsyncStorage.getItem('cprTest:u1'))!).score).toBe(CPR_QUIZ.length);
  await ReactTestRenderer.act(() => r.unmount());
});

test('guider och länk till hjärtstartarregistret', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();
  expect(texts(r).some((t) => t.includes('5–6 cm djupt'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, 'Videor').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Öppna Hjärtstartarregistret').props.onPress());
  expect(openSpy).toHaveBeenCalledWith('https://www.hjartstartarregistret.se');
  await ReactTestRenderer.act(() => r.unmount());
});

test('hitta närmaste hjärtstartare öppnar registret och kartappen', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();
  await ReactTestRenderer.act(() => byLabel(r, 'Hitta närmaste hjärtstartare').props.onPress());
  expect(texts(r)).toContain('Har någon fått hjärtstopp?');
  expect(texts(r).some((t) => t.startsWith('Ring 112 först'))).toBe(true);
  await ReactTestRenderer.act(() => byLabel(r, 'Öppna kartan i Hjärtstartarregistret').props.onPress());
  expect(openSpy).toHaveBeenCalledWith('https://www.hjartstartarregistret.se');
  await ReactTestRenderer.act(async () => byLabel(r, 'Sök hjärtstartare i kartappen').props.onPress());
  expect(openSpy).toHaveBeenLastCalledWith(expect.stringContaining(encodeURIComponent('hjärtstartare')));
  await ReactTestRenderer.act(() => r.unmount());
});
