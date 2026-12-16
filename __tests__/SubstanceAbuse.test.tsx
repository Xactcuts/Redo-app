/**
 * @format
 */

import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDoc, onSnapshot } from 'firebase/firestore';
import SubstanceAbuseScreen from '../src/screens/SubstanceAbuseScreen';
import { MAX_ENTRIES, SUBSTANCE_LOG_PRIVACY, addEntry, loadLog } from '../src/data/substanceLog';
import { LOCAL_PREFIXES } from '../src/data/userData';

// Första versionen har inga konton (beslut 2026-12-16): användaren är alltid gäst.
jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const KEY = 'substanceLog:guest';
const stored = async () => JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]');

const navigation = { navigate: jest.fn() } as any;
const routeFor = (tab?: 'track' | 'urge') => ({ key: 'x', name: 'Substance Abuse', params: tab ? { tab } : undefined }) as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function');

async function render(tab?: 'track' | 'urge') {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<SubstanceAbuseScreen navigation={navigation} route={routeFor(tab)} />);
  });
  return r;
}

// Lägger in poster på telefonen för veckoöversikten.
async function feed(entries: { substance: string; amount: number; resisted?: boolean; daysAgo: number }[]) {
  const list = entries.map((e, i) => {
    const d = new Date();
    d.setDate(d.getDate() - e.daysAgo);
    return { id: String(i), substance: e.substance, amount: e.amount, resisted: !!e.resisted, intensity: null, note: null, createdAtMs: d.getTime() };
  });
  await AsyncStorage.setItem(KEY, JSON.stringify(list));
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('loggar alkohol i standardglas', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byLabel(r, 'Öka').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Öka').props.onPress());
  expect(texts(r)).toContain('3 standardglas');

  await ReactTestRenderer.act(async () => {
    await byText(r, 'Spara').props.onPress();
  });
  // Bara på telefonen – aldrig i molnet.
  expect(addDoc).not.toHaveBeenCalled();
  expect(onSnapshot).not.toHaveBeenCalled();
  expect(await stored()).toEqual([
    expect.objectContaining({ substance: 'alcohol', amount: 3, resisted: false, intensity: null }),
  ]);
  expect(texts(r)).toEqual(expect.arrayContaining(['Sparat. Bra att du håller koll.', 'Alkohol · 3 standardglas', SUBSTANCE_LOG_PRIVACY]));
  expect(texts(r).some((t) => t.startsWith('Logga in'))).toBe(false);
  await ReactTestRenderer.act(() => r.unmount());
});

test('loggar ett sug man stod emot', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Jag stod emot ett sug').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Nikotin').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Styrka 4 av 5').props.onPress());
  await ReactTestRenderer.act(async () => {
    await byText(r, 'Spara').props.onPress();
  });
  expect(addDoc).not.toHaveBeenCalled();
  expect(await stored()).toEqual([
    expect.objectContaining({ substance: 'nicotine', amount: 0, resisted: true, intensity: 4 }),
  ]);
  expect(texts(r)).toContain('Du stod emot suget – det är starkt gjort. 💪');
  await ReactTestRenderer.act(() => r.unmount());
});

test('veckoöversikten räknar dagar utan intag och visar en varsam påminnelse vid riskbruk', async () => {
  await feed([
    { substance: 'alcohol', amount: 5, daysAgo: 1 },
    { substance: 'alcohol', amount: 6, daysAgo: 3 },
    { substance: 'nicotine', amount: 0, resisted: true, daysAgo: 0 },
  ]);
  const r = await render();
  const t = texts(r);
  expect(t).toContain('5 av 7'); // två dagar med intag
  expect(t).toContain('11'); // standardglas totalt
  expect(t.some((x) => x.includes('Socialstyrelsen'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});

test('ta bort en rad: håll inne, bekräfta, raden försvinner från telefonen', async () => {
  await feed([
    { substance: 'alcohol', amount: 2, daysAgo: 0 },
    { substance: 'nicotine', amount: 0, resisted: true, daysAgo: 1 },
  ]);
  const alertSpy = jest.spyOn(Alert, 'alert');
  const r = await render();
  const rows = r.root.findAll((n) => n.props.accessibilityHint === 'Håll inne för att ta bort' && typeof n.props.onLongPress === 'function');
  await ReactTestRenderer.act(() => rows[0].props.onLongPress());
  await ReactTestRenderer.act(async () => {
    await alertSpy.mock.calls[0][2]!.find((b) => b.text === 'Ta bort')!.onPress!();
  });
  expect(await stored()).toEqual([expect.objectContaining({ id: '1' })]);
  expect(texts(r)).not.toContain('Alkohol · 2 standardglas');
  await ReactTestRenderer.act(() => r.unmount());
});

test('radera hela loggen: frågar först och raderar från telefonen', async () => {
  await feed([{ substance: 'alcohol', amount: 2, daysAgo: 0 }]);
  const alertSpy = jest.spyOn(Alert, 'alert');
  const r = await render();
  await ReactTestRenderer.act(() => byLabel(r, 'Radera hela loggen').props.onPress());
  expect(await AsyncStorage.getItem(KEY)).not.toBeNull(); // inget raderat före svaret
  await ReactTestRenderer.act(async () => {
    await alertSpy.mock.calls[0][2]!.find((b) => b.text === 'Radera')!.onPress!();
  });
  expect(await AsyncStorage.getItem(KEY)).toBeNull();
  expect(texts(r)).toEqual(expect.arrayContaining(['Loggen är raderad.', 'Inget loggat än.']));
  await ReactTestRenderer.act(() => r.unmount());
});

test('radera hela loggen: om raderingen misslyckas visas ett fel och loggen finns kvar', async () => {
  await feed([{ substance: 'alcohol', amount: 2, daysAgo: 0 }]);
  const alertSpy = jest.spyOn(Alert, 'alert');
  const removeSpy = jest.spyOn(AsyncStorage, 'removeItem').mockRejectedValueOnce(new Error('disk'));
  const r = await render();
  await ReactTestRenderer.act(() => byLabel(r, 'Radera hela loggen').props.onPress());
  await ReactTestRenderer.act(async () => {
    await alertSpy.mock.calls[0][2]!.find((b) => b.text === 'Radera')!.onPress!();
  });
  expect(texts(r)).toEqual(expect.arrayContaining(['Det gick inte att radera loggen. Försök igen.', 'Alkohol · 2 standardglas']));
  removeSpy.mockRestore();
  await ReactTestRenderer.act(() => r.unmount());
});

test('loggen: prefixet följer med vid export och radering, och den växer inte utan gräns', async () => {
  expect(LOCAL_PREFIXES).toContain('substanceLog:');
  const many = Array.from({ length: MAX_ENTRIES }, (_, i) => ({
    id: String(i), substance: 'alcohol', amount: 1, resisted: false, intensity: null, note: null, createdAtMs: 1000 + i,
  }));
  await AsyncStorage.setItem(KEY, JSON.stringify(many));
  const next = await addEntry(null, { substance: 'nicotine', amount: 1, resisted: false, intensity: null, note: null }, 999999);
  expect(next).toHaveLength(MAX_ENTRIES);
  expect(next[0].substance).toBe('nicotine'); // nyast först
  expect((await loadLog(null)).some((e) => e.createdAtMs === 1000)).toBe(false); // den äldsta har tagits bort
});

test('fliken "När suget kommer" har urge surfing och HALT', async () => {
  const r = await render('urge');
  expect(texts(r)).toEqual(expect.arrayContaining(['Suget går över 🌊', 'Lägg märke till suget', 'Hungrig?', 'Alkoholhjälpen', 'Droghjälpen']));
  await ReactTestRenderer.act(() => byText(r, 'Fyrkantsandning').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Self-Help Exercises', { exercise: 'breathing' });
  await ReactTestRenderer.act(() => r.unmount());
});
