/**
 * @format
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from '@react-native-community/geolocation';
import { formatPositionNote, getPosition, GPS_OPTIONS, NETWORK_OPTIONS } from '../src/utils/location';
import { DEMO_POSITION_KEY } from '../src/data/demoPosition';

const geo = Geolocation.getCurrentPosition as jest.Mock;
const ok = (accuracy: number) => (success: (p: unknown) => void) =>
  success({ coords: { latitude: 60.1758, longitude: 18.1801, accuracy }, timestamp: 1765400000000 });
const fail = (code: number) => (_ok: unknown, error: (e: unknown) => void) => error({ code, message: 'fel' });

beforeEach(async () => {
  await AsyncStorage.clear();
  geo.mockClear();
});

test('GPS först med 10 s tidsgräns – lyckas det används inget reservläge', async () => {
  geo.mockImplementationOnce(ok(8));
  const p = await getPosition();
  expect(p).toMatchObject({ latitude: 60.1758, longitude: 18.1801, accuracy: 8, source: 'gps' });
  expect(geo).toHaveBeenCalledTimes(1);
  expect(geo.mock.calls[0][2]).toEqual(GPS_OPTIONS);
  expect(GPS_OPTIONS).toMatchObject({ enableHighAccuracy: true, timeout: 10000 });
});

test.each([2, 3])('kod %i från GPS: nytt försök via wifi och mobilnät, och källan blir "nät"', async (code) => {
  geo.mockImplementationOnce(fail(code)).mockImplementationOnce(ok(800));
  const p = await getPosition();
  expect(p).toMatchObject({ accuracy: 800, source: 'nät' });
  expect(geo).toHaveBeenCalledTimes(2);
  expect(geo.mock.calls[1][2]).toEqual(NETWORK_OPTIONS);
  expect(NETWORK_OPTIONS.enableHighAccuracy).toBe(false);
  // En nyligen känd position (några minuter) får användas.
  expect(NETWORK_OPTIONS.maximumAge).toBeGreaterThanOrEqual(2 * 60 * 1000);
  expect(formatPositionNote(p)).toBe('Ungefärlig position (±800 m)');
});

test('felmeddelandet kommer bara när båda försöken misslyckas', async () => {
  geo.mockImplementationOnce(fail(3)).mockImplementationOnce(fail(2));
  await expect(getPosition()).rejects.toThrow('varken med GPS eller via wifi och mobilnät');
  expect(geo).toHaveBeenCalledTimes(2);

  geo.mockClear();
  geo.mockImplementationOnce(fail(2)).mockImplementationOnce(fail(3));
  await expect(getPosition()).rejects.toThrow('både med GPS och via wifi och mobilnät');
  expect(geo).toHaveBeenCalledTimes(2);
});

test('nekad behörighet (kod 1) ger inget nytt försök', async () => {
  geo.mockImplementationOnce(fail(1));
  await expect(getPosition()).rejects.toThrow('fick inte använda din position');
  expect(geo).toHaveBeenCalledTimes(1);
});

test('GPS-position och demoposition visas med bara noggrannheten', () => {
  expect(formatPositionNote({ accuracy: 12, source: 'gps' })).toBe('±12 m');
  expect(formatPositionNote({ accuracy: 10, source: 'demo' })).toBe('±10 m');
});

test('vald demoposition returneras direkt (±10 m, källa "demo") utan att GPS frågas', async () => {
  await AsyncStorage.setItem(DEMO_POSITION_KEY, 'syssleback');
  const p = await getPosition();
  expect(p).toMatchObject({ latitude: 60.72981, longitude: 12.87383, accuracy: 10, source: 'demo' });
  expect(geo).not.toHaveBeenCalled();
});
