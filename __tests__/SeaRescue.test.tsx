/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import Geolocation from '@react-native-community/geolocation';
import SeaRescueScreen from '../src/screens/SeaRescueScreen';
import { formatDDM, formatDecimal } from '../src/utils/location';

jest.useFakeTimers();

const mockNavigate = jest.fn();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<SeaRescueScreen {...({ navigation: { navigate: mockNavigate } } as unknown as React.ComponentProps<typeof SeaRescueScreen>)} />);
  });
  return r;
}

beforeEach(() => jest.clearAllMocks());

test('position i grader och decimalminuter, som till sjöss', () => {
  expect(formatDDM(59.33258, 18.0649)).toBe('N 59° 19,955′  E 018° 03,894′');
  expect(formatDDM(-33.5, -70.016667)).toBe('S 33° 30,000′  W 070° 01,000′');
  expect(formatDDM(57.99999999, 11.5)).toBe('N 58° 00,000′  E 011° 30,000′');
  expect(formatDecimal(59.33258, 18.0649)).toBe('59.33258, 18.06490');
});

test('visar positionen direkt och kan dela den via sms', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();
  expect(Geolocation.getCurrentPosition).toHaveBeenCalledTimes(1);
  expect(texts(r)).toContain('N 59° 19,955′  E 018° 03,894′');
  expect(texts(r)).toContain('59.33258, 18.06490 · ±12 m');
  await ReactTestRenderer.act(() => byLabel(r, 'Dela position via sms').props.onPress());
  const url = openSpy.mock.calls[0][0] as string;
  expect(url.startsWith('sms:&body=')).toBe(true);
  const body = decodeURIComponent(url.split('body=')[1]);
  expect(body).toContain('N 59° 19,955′');
  expect(body).toContain('openstreetmap.org/?mlat=59.33258&mlon=18.06490');
  await ReactTestRenderer.act(() => r.unmount());
});

test('ring 112 frågar först och MAYDAY-texten innehåller positionen', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const r = await render();
  await ReactTestRenderer.act(() => byLabel(r, 'Ring 112 och begär sjöräddning').props.onPress());
  expect(alertSpy).toHaveBeenCalled();
  const vhf = r.root.find(
    (n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === 'Larma på VHF kanal 16').length > 0,
  );
  await ReactTestRenderer.act(() => vhf.props.onPress());
  expect(texts(r)).toContain('Position: N 59° 19,955′  E 018° 03,894′');
  await ReactTestRenderer.act(() => r.unmount());
});

test('visar ett tydligt fel när positionen inte går att få', async () => {
  (Geolocation.getCurrentPosition as jest.Mock).mockImplementationOnce((_ok, fail) => fail({ code: 1, message: 'denied' }));
  const r = await render();
  expect(texts(r).some((t) => t.startsWith('Appen fick inte använda din position'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});
