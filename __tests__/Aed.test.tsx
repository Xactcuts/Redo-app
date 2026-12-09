/**
 * @format
 */

import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import NearbyAeds from '../src/components/NearbyAeds';
import { buildQuery, coarse, parseAeds, type OsmElement } from '../src/data/aed';
import { compassDirection, directionsUrl, distanceMeters, formatDistance } from '../src/utils/location';

jest.useFakeTimers();

const ME = { lat: 59.33258, lon: 18.0649 };
const ELEMENTS: OsmElement[] = [
  { type: 'node', id: 2, lat: 59.3346, lon: 18.0632, tags: { emergency: 'defibrillator', name: 'Centralstationen', opening_hours: '24/7' } },
  { type: 'node', id: 1, lat: 59.3329, lon: 18.0655, tags: { emergency: 'defibrillator', 'defibrillator:location': 'Vid entrén', indoor: 'yes' } },
  { type: 'node', id: 3, lat: 59.3327, lon: 18.065, tags: { emergency: 'defibrillator', access: 'private' } },
  { type: 'way', id: 4, center: { lat: 59.34, lon: 18.07 }, tags: { emergency: 'defibrillator', operator: 'Region Stockholm' } },
];

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

const fetchMock = jest.fn();
beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  (globalThis as unknown as { fetch: jest.Mock }).fetch = fetchMock;
});

test('avstånd, riktning och format', () => {
  expect(Math.round(distanceMeters(59.0, 18.0, 59.01, 18.0))).toBe(1112);
  expect(compassDirection(59, 18, 59.01, 18)).toBe('norr');
  expect(compassDirection(59, 18, 59, 18.01)).toBe('öster');
  expect(compassDirection(59, 18, 58.99, 17.99)).toBe('sydväst');
  expect(formatDistance(324)).toBe('320 m');
  expect(formatDistance(1449)).toBe('1,4 km');
  expect(directionsUrl(59.1, 18.2, 'ios')).toBe('https://maps.apple.com/?daddr=59.1,18.2&dirflg=w');
  expect(directionsUrl(59.1, 18.2, 'android')).toContain('destination=59.1,18.2&travelmode=walking');
});

test('frågan skickar bara en avrundad position', () => {
  expect(coarse(59.332581)).toBe(59.333);
  expect(buildQuery(ME.lat, ME.lon, 2000)).toContain('around:2000,59.333,18.065');
});

test('sorterar efter avstånd och tar bort privata hjärtstartare', () => {
  const aeds = parseAeds(ELEMENTS, ME.lat, ME.lon);
  expect(aeds.map((a) => a.id)).toEqual(['node/1', 'node/2', 'way/4']);
  expect(aeds[0]).toMatchObject({ name: 'Hjärtstartare', where: 'Vid entrén', indoor: true });
  expect(aeds[1].hours).toBe('Dygnet runt');
  expect(aeds[2].name).toBe('Region Stockholm');
});

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<NearbyAeds />);
  });
  return r;
}

test('hittar närmaste hjärtstartare och navigerar dit', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  fetchMock.mockResolvedValue({ ok: true, json: () => Promise.resolve({ elements: ELEMENTS }) });
  const r = await render();
  expect(texts(r)).toContain('🚧 Under uppbyggnad');
  await ReactTestRenderer.act(async () => byLabel(r, 'Visa hjärtstartare nära min position').props.onPress());
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(decodeURIComponent(fetchMock.mock.calls[0][1].body)).toContain('around:2000,59.333,18.065');
  expect(texts(r)).toContain('NÄRMAST');
  expect(texts(r)).toContain('📍 Vid entrén');
  const nav = r.root.findAll(
    (n) => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith('Navigera till') && typeof n.props.onPress === 'function',
  )[0];
  await ReactTestRenderer.act(() => nav.props.onPress());
  expect(openSpy).toHaveBeenCalledWith(expect.stringContaining('maps.apple.com/?daddr=59.3329,18.0655'));
  await ReactTestRenderer.act(() => r.unmount());
});

test('söker brett om inget finns nära, och säger till om sökningen misslyckas', async () => {
  fetchMock
    .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ elements: [] }) })
    .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ elements: [] }) })
    .mockRejectedValueOnce(new Error('offline'))
    .mockRejectedValueOnce(new Error('offline'));
  const r = await render();
  await ReactTestRenderer.act(async () => byLabel(r, 'Visa hjärtstartare nära min position').props.onPress());
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(texts(r).some((t) => t.includes('Inga hjärtstartare hittades inom 10,0 km'))).toBe(true);
  await ReactTestRenderer.act(async () => byLabel(r, 'Visa hjärtstartare nära min position').props.onPress());
  expect(texts(r).some((t) => t.startsWith('Det gick inte att söka efter hjärtstartare'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});
