/**
 * @format
 */

import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import EducationalResourcesScreen from '../src/screens/EducationalResourcesScreen';
import { ARTICLES, readingMinutes } from '../src/data/articles';

const navigation = { navigate: jest.fn(), setOptions: jest.fn() } as any;
const route = { key: 'x', name: 'Educational Resources' } as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<EducationalResourcesScreen navigation={navigation} route={route} />);
  });
  return r;
}

beforeEach(() => jest.clearAllMocks());

test('alla artiklar har innehåll och rimlig lästid', () => {
  for (const a of ARTICLES) {
    expect(a.body.length).toBeGreaterThan(1);
    expect(readingMinutes(a)).toBeGreaterThanOrEqual(1);
  }
});

test('filtrera på kategori', async () => {
  const r = await render();
  expect(texts(r)).toContain('Ångest – vad är det?');
  await ReactTestRenderer.act(() => byLabel(r, 'Visa Få hjälp').props.onPress());
  const t = texts(r);
  expect(t).toContain('När ska jag söka hjälp?');
  expect(t).not.toContain('Ångest – vad är det?');
  await ReactTestRenderer.act(() => r.unmount());
});

test('läsa en artikel och gå till ett verktyg i appen', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byLabel(r, 'Panikattack – så tar du dig igenom den').props.onPress());
  expect(texts(r).some((t) => t.startsWith('En panikattack är'))).toBe(true);
  expect(navigation.setOptions).toHaveBeenLastCalledWith({ title: 'Artikel' });

  await ReactTestRenderer.act(() => byText(r, 'Prova jordning 5-4-3-2-1').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Self-Help Exercises', { exercise: 'grounding' });

  await ReactTestRenderer.act(() => byText(r, '← Alla artiklar').props.onPress());
  expect(texts(r)).toContain('Ångest – vad är det?');
  await ReactTestRenderer.act(() => r.unmount());
});

test('videofliken öppnar trovärdiga källor', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, '🎬 Videor').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Öppna UR Play').props.onPress());
  expect(openSpy).toHaveBeenCalledWith('https://urplay.se');
  await ReactTestRenderer.act(() => r.unmount());
});
