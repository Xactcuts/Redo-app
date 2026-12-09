/**
 * @format
 */

import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { OfflineManager } from '@maplibre/maplibre-react-native';
import TrailMapScreen from '../src/screens/TrailMapScreen';
import { MAX_PACK_TILES, bundledPois, formatCourse, formatSpeed, poisToGeoJSON, tileCount, type Bounds } from '../src/data/trailMap';

jest.useFakeTimers();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

const fetchMock = jest.fn();
(globalThis as any).fetch = fetchMock;

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<TrailMapScreen />);
  });
  return r;
}

const regionChange = async (r: ReactTestRenderer.ReactTestRenderer, bounds: Bounds, zoom: number) =>
  ReactTestRenderer.act(async () => {
    r.root.findByProps({ testID: 'Map' }).props.onRegionDidChange({ nativeEvent: { bounds, zoom, center: [0, 0], bearing: 0, pitch: 0 } });
  });

beforeEach(() => {
  fetchMock.mockReset();
  (OfflineManager as any)._reset();
  jest.clearAllMocks();
});

test('räknar kartrutor och stoppar för stora områden', () => {
  // Ett område på ungefär 25 × 25 km i Jämtlandsfjällen ryms i en nedladdning.
  expect(tileCount([12.5, 63.1, 13.0, 63.33])).toBeLessThan(MAX_PACK_TILES);
  // Hela fjällkedjan gör det inte.
  expect(tileCount([11, 61, 24, 69])).toBeGreaterThan(MAX_PACK_TILES);
  // Rutorna är 512 pixlar: nivå 8 och 9 hämtar rutor på nivå 7 och 8.
  expect(tileCount([12.5, 63.1, 12.51, 63.11], 8, 9)).toBe(2);
});

test('stugor, rastskydd och hjälptelefoner följer med appen', () => {
  const pois = bundledPois();
  expect(pois.length).toBeGreaterThan(1000);
  const kinds = new Set(pois.map((p) => p.kind));
  expect([...kinds].sort()).toEqual(['hut', 'phone', 'shelter']);
  // Alla ligger i fjällen, ungefär mellan Dalarna och Treriksröset.
  expect(pois.every((p) => p.lat >= 61 && p.lat <= 69.1 && p.lon >= 11.9 && p.lon <= 23)).toBe(true);
  expect(pois.some((p) => p.name === 'Storulvåns Fjällstation')).toBe(true);
  const geo = poisToGeoJSON(bundledPois([['n1', 'phone', 63.3, 12.5, '']]));
  expect(geo.features[0].properties).toEqual({ kind: 'phone', name: 'Hjälptelefon' });
});

test('riktning och fart visas bara när man rör sig', () => {
  expect(formatCourse(47, 1.2)).toBe('NO 47°');
  expect(formatCourse(359.6, 2)).toBe('N 0°');
  expect(formatCourse(90, 0.1)).toBeUndefined();
  expect(formatCourse(null, 2)).toBeUndefined();
  expect(formatSpeed(1.25)).toBe('4,5 km/h');
  expect(formatSpeed(0)).toBeUndefined();
});

test('visar position i SWEREF 99 TM, färdriktning och följer användaren', async () => {
  const r = await render();
  expect(texts(r).some((t) => t.startsWith('N 70') && t.includes('E 3'))).toBe(true);
  expect(texts(r).some((t) => t.includes('Du rör dig mot NO 47°') && t.includes('4,3 km/h'))).toBe(true);
  expect(r.root.findByProps({ testID: 'Camera' }).props.trackUserLocation).toBe('default');
  expect(r.root.findByProps({ testID: 'NativeUserLocation' }).props.mode).toBe('course');
  await ReactTestRenderer.act(() => byLabel(r, 'Visa färdriktningen uppåt').props.onPress());
  expect(r.root.findByProps({ testID: 'Camera' }).props.trackUserLocation).toBe('course');
  // Användaren drar i kartan: följningen släpper.
  await ReactTestRenderer.act(() => r.root.findByProps({ testID: 'Camera' }).props.onTrackUserLocationChange({ nativeEvent: { trackUserLocation: null } }));
  expect(r.root.findByProps({ testID: 'Camera' }).props.trackUserLocation).toBeUndefined();
  await ReactTestRenderer.act(() => r.unmount());
});

test('punkterna visas utan att appen frågar någon tjänst om området', async () => {
  const r = await render();
  await regionChange(r, [12.5, 63.1, 12.7, 63.25], 11);
  await ReactTestRenderer.act(async () => jest.advanceTimersByTime(3000));
  expect(fetchMock).not.toHaveBeenCalled();
  expect(r.root.findByProps({ testID: 'GeoJSONSource' }).props.data.features.length).toBeGreaterThan(1000);
  await ReactTestRenderer.act(() => r.unmount());
});

test('sparar området som visas – men inte om det är för stort', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const r = await render();
  await regionChange(r, [11, 61, 24, 69], 5);
  await ReactTestRenderer.act(async () => byLabel(r, 'Spara kartan för området').props.onPress());
  expect(alertSpy).toHaveBeenLastCalledWith('Området är för stort', expect.stringContaining('Zooma in'));
  expect(OfflineManager.createPack).not.toHaveBeenCalled();

  await regionChange(r, [12.5, 63.15, 12.7, 63.25], 11);
  await ReactTestRenderer.act(async () => byLabel(r, 'Spara kartan för området').props.onPress());
  const buttons = alertSpy.mock.calls.at(-1)![2] as { text: string; onPress?: () => void }[];
  await ReactTestRenderer.act(async () => buttons.find((b) => b.text === 'Spara')!.onPress!());
  expect(OfflineManager.createPack).toHaveBeenCalledWith(
    expect.objectContaining({ mapStyle: 'https://tiles.openfreemap.org/styles/liberty', bounds: [12.5, 63.15, 12.7, 63.25], minZoom: 8, maxZoom: 15 }),
    expect.any(Function),
    expect.any(Function),
  );
  await ReactTestRenderer.act(async () =>
    (OfflineManager as any).lastProgress({ id: 'pack1', state: 'complete', percentage: 100, completedResourceSize: 2000000 }),
  );
  expect(texts(r)).toContain('1 område sparat – visa ›');
  await ReactTestRenderer.act(() => r.unmount());
});
