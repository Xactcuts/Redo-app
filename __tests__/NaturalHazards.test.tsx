/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import NaturalHazardsScreen from '../src/screens/NaturalHazardsScreen';
import { HAZARDS } from '../src/data/naturalHazards';
import { ALWAYS_FREE } from '../src/access/tiers';

const navigation = { navigate: jest.fn() } as any;
const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render(hazard?: string) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <NaturalHazardsScreen navigation={navigation} route={{ key: 'k', name: 'Natural Hazards', params: hazard ? { hazard } : undefined } as any} />,
    );
  });
  return r;
}

beforeEach(() => jest.clearAllMocks());

test('fem händelser med före, under och efter, alltid gratis', () => {
  expect(ALWAYS_FREE).toContain('Natural Hazards');
  expect(HAZARDS.map((h) => h.id)).toEqual(['storm', 'flood', 'fire', 'heat', 'snow']);
  for (const h of HAZARDS) for (const p of ['before', 'during', 'after'] as const) expect(h[p].length).toBeGreaterThan(0);
});

test('byt händelse och skede, och värmebölja länkar till första hjälpen', async () => {
  const r = await render();
  expect(texts(r)).toContain('🌪️  Storm');
  await ReactTestRenderer.act(() => byLabel(r, 'Skogsbrand').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'Under').props.onPress());
  expect(texts(r).some((t) => t.includes('Stäng av köksfläkt'))).toBe(true);
  await ReactTestRenderer.act(() => byLabel(r, 'Värmebölja').props.onPress());
  expect(texts(r)).toEqual(expect.arrayContaining(['☀️  Värmebölja']));
  await ReactTestRenderer.act(() => byText(r, 'Under').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'Första hjälpen: Värmeslag ›').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('First Aid', { tab: 'body' });
  await ReactTestRenderer.act(() => byText(r, 'Strömavbrott timme för timme').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Home Preparedness', { tab: 'power' });
  await ReactTestRenderer.act(() => r.unmount());
});

test('112 frågar först och SMHI-länken öppnas', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render('flood');
  expect(texts(r)).toContain('🌊  Översvämning');
  await ReactTestRenderer.act(() => byLabel(r, 'Ring 112 vid fara för liv').props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa 112?', expect.any(String), expect.any(Array));
  await ReactTestRenderer.act(() => byLabel(r, 'Öppna Aktuella vädervarningar').props.onPress());
  expect(openSpy).toHaveBeenCalledWith(expect.stringContaining('smhi.se'));
  await ReactTestRenderer.act(() => r.unmount());
});
