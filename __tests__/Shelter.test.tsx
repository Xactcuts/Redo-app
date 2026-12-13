/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import ShelterScreen from '../src/screens/ShelterScreen';
import WarningSignalsScreen from '../src/screens/WarningSignalsScreen';
import { AIR_RAID, SHELTER_INFO_URL, SHELTER_MAP_URL, SHELTER_NOT_ALLOWED, STAY_INSIDE, VMA_INFO_URL } from '../src/data/shelter';
import { ALWAYS_FREE, MODULE_TIER } from '../src/access/tiers';
import { TOOL_GROUPS } from '../src/screens/HomeScreen';
import { toneFor } from '../src/screenTone';

jest.useFakeTimers();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: jest.fn(),
}));

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

beforeEach(() => jest.restoreAllMocks());

test('alltid gratis, skarp stil och i gruppen Totalförsvaret', () => {
  expect(MODULE_TIER.Shelter).toBe('free');
  expect(ALWAYS_FREE).toContain('Shelter');
  expect(toneFor('Shelter')).toBe('sharp');
  const group = TOOL_GROUPS.find((g) => g.title === 'Totalförsvaret')!;
  const routes = group.tools.map((t) => t.route);
  expect(routes.indexOf('Shelter')).toBe(routes.indexOf('Warning Signals') + 1);
  for (const url of [SHELTER_MAP_URL, SHELTER_INFO_URL, VMA_INFO_URL]) expect(url.startsWith('https://')).toBe(true);
});

test('stanna inne, flyglarm, skyddsrumskartan och samtal som frågar först', async () => {
  const navigate = jest.fn();
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  let r!: ReactTestRenderer.ReactTestRenderer;
  const props = { navigation: { navigate }, route: { key: 'k', name: 'Shelter' } } as unknown as React.ComponentProps<typeof ShelterScreen>;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<ShelterScreen {...props} />);
  });
  const t = texts(r);
  for (const s of STAY_INSIDE) expect(t).toContain(s);
  for (const s of AIR_RAID) expect(t).toContain(`•  ${s}`);
  for (const s of SHELTER_NOT_ALLOWED) expect(t).toContain(`•  ${s}`);
  expect(STAY_INSIDE.some((s) => s.includes('ventilationen'))).toBe(true);

  await ReactTestRenderer.act(() => byLabel(r, 'Hitta närmaste skyddsrum på MCF:s karta').props.onPress());
  expect(openSpy).toHaveBeenCalledWith(SHELTER_MAP_URL);
  await ReactTestRenderer.act(() => byLabel(r, 'Ring 112 vid akut fara').props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa 112?', expect.any(String), expect.any(Array));
  expect(openSpy).not.toHaveBeenCalledWith('tel:112');
  await ReactTestRenderer.act(() => byText(r, '📢 Så låter varningssignalerna ›').props.onPress());
  expect(navigate).toHaveBeenCalledWith('Warning Signals');
  await ReactTestRenderer.act(() => r.unmount());
});

test('VMA och flyglarm i VMA och Hesa Fredrik länkar till skyddsrummen', async () => {
  const navigate = jest.fn();
  let r!: ReactTestRenderer.ReactTestRenderer;
  const props = { navigation: { navigate }, route: { key: 'k', name: 'Warning Signals' } } as unknown as React.ComponentProps<typeof WarningSignalsScreen>;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<WarningSignalsScreen {...props} />);
  });
  await ReactTestRenderer.act(() => byText(r, 'Stanna inne – så gör du ›').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'Hitta skyddsrum ›').props.onPress());
  expect(navigate).toHaveBeenCalledTimes(2);
  expect(navigate).toHaveBeenCalledWith('Shelter');
  await ReactTestRenderer.act(() => r.unmount());
});
