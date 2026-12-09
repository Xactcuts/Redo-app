/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { addDoc, onSnapshot } from 'firebase/firestore';
import SubstanceAbuseScreen from '../src/screens/SubstanceAbuseScreen';

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: { uid: 'test-uid' }, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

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
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<SubstanceAbuseScreen navigation={navigation} route={routeFor(tab)} />);
  });
  return r;
}

// Fejkar Firestore-data för veckoöversikten.
function feed(entries: { substance: string; amount: number; resisted?: boolean; daysAgo: number }[]) {
  (onSnapshot as jest.Mock).mockImplementationOnce((_q, next) => {
    next({
      docs: entries.map((e, i) => ({
        id: String(i),
        data: () => {
          const d = new Date();
          d.setDate(d.getDate() - e.daysAgo);
          return { ...e, resisted: !!e.resisted, createdAt: { toDate: () => d } };
        },
      })),
    });
    return jest.fn();
  });
}

beforeEach(() => jest.clearAllMocks());

test('loggar alkohol i standardglas', async () => {
  (addDoc as jest.Mock).mockResolvedValueOnce({ id: 'ny' });
  const r = await render();
  await ReactTestRenderer.act(() => byLabel(r, 'Öka').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Öka').props.onPress());
  expect(texts(r)).toContain('3 standardglas');

  await ReactTestRenderer.act(async () => {
    await byText(r, 'Spara').props.onPress();
  });
  expect(addDoc).toHaveBeenCalledWith(
    undefined,
    expect.objectContaining({ substance: 'alcohol', amount: 3, resisted: false, intensity: null }),
  );
  expect(texts(r)).toContain('Sparat. Bra att du håller koll.');
  await ReactTestRenderer.act(() => r.unmount());
});

test('loggar ett sug man stod emot', async () => {
  (addDoc as jest.Mock).mockResolvedValueOnce({ id: 'ny' });
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Jag stod emot ett sug').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Nikotin').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Styrka 4 av 5').props.onPress());
  await ReactTestRenderer.act(async () => {
    await byText(r, 'Spara').props.onPress();
  });
  expect(addDoc).toHaveBeenCalledWith(
    undefined,
    expect.objectContaining({ substance: 'nicotine', amount: 0, resisted: true, intensity: 4 }),
  );
  expect(texts(r)).toContain('Du stod emot suget – det är starkt gjort. 💪');
  await ReactTestRenderer.act(() => r.unmount());
});

test('veckoöversikten räknar dagar utan intag och visar en varsam påminnelse vid riskbruk', async () => {
  feed([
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

test('fliken "När suget kommer" har urge surfing och HALT', async () => {
  const r = await render('urge');
  expect(texts(r)).toEqual(expect.arrayContaining(['Suget går över 🌊', 'Lägg märke till suget', 'Hungrig?', 'Alkoholhjälpen', 'Droghjälpen']));
  await ReactTestRenderer.act(() => byText(r, 'Fyrkantsandning').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Self-Help Exercises', { exercise: 'breathing' });
  await ReactTestRenderer.act(() => r.unmount());
});
