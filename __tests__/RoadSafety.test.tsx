/**
 * @format
 */

import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import RoadSafetyScreen from '../src/screens/RoadSafetyScreen';
import { ALWAYS_FREE } from '../src/access/tiers';

const navigation = { navigate: jest.fn() } as any;
const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];

async function render(tab?: 'accident' | 'wildlife') {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <RoadSafetyScreen navigation={navigation} route={{ key: 'k', name: 'Road Safety', params: tab ? { tab } : undefined } as any} />,
    );
  });
  return r;
}

beforeEach(() => jest.clearAllMocks());

test('trafikolycka: stanna, varna, larma, rädda och länkar till HLR', async () => {
  expect(ALWAYS_FREE).toContain('Road Safety');
  const r = await render();
  expect(texts(r)).toEqual(expect.arrayContaining(['1. STANNA', '2. VARNA', '3. LARMA', '4. RÄDDA']));
  expect(texts(r).some((t) => t.includes('minst 100 meter'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, '❤️ HLR').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('CPR');
  await ReactTestRenderer.act(() => r.unmount());
});

test('viltolycka: ring 112 även om djuret är dött, märk platsen och rör inte djuret', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Viltolycka').props.onPress());
  expect(texts(r)).toEqual(expect.arrayContaining(['Ring 112', 'Märk platsen', 'Rör inte djuret']));
  expect(texts(r).some((t) => t.includes('ligger dött'))).toBe(true);
  expect(texts(r).some((t) => t.includes('viltolycksremsa'))).toBe(true);
  await ReactTestRenderer.act(() => r.root.findByProps({ accessibilityLabel: 'Ring 112 vid olycka' }).props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa 112?', expect.any(String), expect.any(Array));
  await ReactTestRenderer.act(() => r.unmount());
});
