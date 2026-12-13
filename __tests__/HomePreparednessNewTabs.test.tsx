/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import HomePreparednessScreen from '../src/screens/HomePreparednessScreen';
import { WATER_LINKS, WATER_SECTIONS } from '../src/data/waterHygiene';
import { CARE_LINKS, CARE_SECTIONS } from '../src/data/medicalCare';
import { POWER_TOPICS } from '../src/data/preparedness';

jest.useFakeTimers();

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: { uid: 'u1' }, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const navigation = { navigate: jest.fn() } as any;
const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render(tab: 'water' | 'care' | 'power') {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <HomePreparednessScreen navigation={navigation} route={{ key: 'k', name: 'Home Preparedness', params: { tab } } as any} />,
    );
  });
  return r;
}

beforeEach(() => jest.clearAllMocks());

test('datan har unika rubriker och bara https-länkar', () => {
  for (const list of [WATER_SECTIONS, CARE_SECTIONS]) {
    const titles = list.map((s) => s.title);
    expect(new Set(titles).size).toBe(titles.length);
    for (const s of list) expect(s.points.length).toBeGreaterThan(0);
  }
  for (const l of [...WATER_LINKS, ...CARE_LINKS]) expect(l.url.startsWith('https://')).toBe(true);
});

test('flikraden har sju flikar i rätt ordning', async () => {
  const r = await render('water');
  const tabs = r.root.findAll((n) => n.props.accessibilityRole === 'tab' && typeof n.props.onPress === 'function');
  const labels = tabs.map((t) => t.findAll((c) => typeof c.props.children === 'string')[0].props.children);
  expect(labels).toEqual(['Checklista', 'Räkna', 'Strömavbrott', 'Vatten och hygien', 'Läkemedel och omsorg', 'Långvarig kris', 'Larm och krig']);
  await ReactTestRenderer.act(() => r.unmount());
});

test('vatten och hygien: nödtoalett, kokning och länk till Vatten i kris', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render('water');
  expect(texts(r)).toEqual(expect.arrayContaining(WATER_SECTIONS.map((s) => s.title)));
  await ReactTestRenderer.act(() => byText(r, 'Nödtoalett').props.onPress());
  expect(texts(r).some((t) => t.includes('Spola inte'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, 'Koka och rena vatten').props.onPress());
  expect(texts(r).some((t) => t.includes('bubblar kraftigt'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, '🚰 Vatten i kris').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Water Crisis');
  await ReactTestRenderer.act(() => byLabel(r, `Öppna ${WATER_LINKS[0].title}`).props.onPress());
  expect(openSpy).toHaveBeenCalledWith(WATER_LINKS[0].url);
  await ReactTestRenderer.act(() => r.unmount());
});

test('läkemedel och omsorg: medicin för en månad, Giftinformationscentralen frågar först och nödkortet', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const r = await render('care');
  await ReactTestRenderer.act(() => byText(r, 'Medicin för en månad').props.onPress());
  expect(texts(r).some((t) => t.includes('en månads förbrukning'))).toBe(true);
  await ReactTestRenderer.act(() => byLabel(r, 'Ring Giftinformationscentralen').props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa Giftinformationscentralen?', expect.any(String), expect.any(Array));
  const ring = (alertSpy.mock.calls[0][2] as { text: string; onPress?: () => void }[]).find((b) => b.text === 'Ring')!;
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  ring.onPress!();
  expect(openSpy).toHaveBeenCalledWith('tel:0104566700');
  await ReactTestRenderer.act(() => byText(r, '🆘 Nödkort').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('ICE Card');
  await ReactTestRenderer.act(() => r.unmount());
});

test('strömavbrott: värme i ett rum och grillen bara utomhus', async () => {
  const heat = POWER_TOPICS.find((t) => t.title === 'Värme utan el')!;
  expect(heat.points.some((p) => p.includes('ett rum'))).toBe(true);
  const food = POWER_TOPICS.find((t) => t.title === 'Mat')!;
  expect(food.points.some((p) => p.includes('Grillen får bara användas utomhus'))).toBe(true);
  const r = await render('power');
  await ReactTestRenderer.act(() => byText(r, 'Mat').props.onPress());
  expect(texts(r).some((t) => t.includes('aldrig under köksfläkten'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});
