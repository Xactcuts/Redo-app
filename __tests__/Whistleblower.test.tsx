/**
 * @format
 */

import React from 'react';
import { Share } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker';
import WhistleblowerScreen from '../src/screens/WhistleblowerScreen';
import { NOTES_KEY, notesToText } from '../src/data/whistleblowing';
import { clearLocalData } from '../src/data/userData';

const navigation = { navigate: jest.fn() } as any;
const route = { key: 'x', name: 'Whistleblower' } as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];
const input = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onChangeText === 'function')[0];

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<WhistleblowerScreen navigation={navigation} route={route} />);
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('rättigheter och kanaler visas', async () => {
  const r = await render();
  expect(texts(r)).toEqual(expect.arrayContaining(['Vad är visselblåsning?', 'Vilket skydd har du?']));
  await ReactTestRenderer.act(() => byText(r, 'Vart rapportera?').props.onPress());
  expect(texts(r)).toEqual(expect.arrayContaining(['Intern rapporteringskanal', 'Extern kanal hos en myndighet', 'Offentliggörande']));
  await ReactTestRenderer.act(() => r.unmount());
});

test('dokumentation sparas bara på telefonen, med bild, och kan delas som text', async () => {
  (launchImageLibrary as jest.Mock).mockResolvedValueOnce({ assets: [{ base64: 'QUJD', type: 'image/jpeg' }] });
  const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as any);
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Dokumentera').props.onPress());
  expect(texts(r)).toContain('🔒 Bara på din telefon');

  // Kräver text
  await ReactTestRenderer.act(async () => {
    await byText(r, 'Spara anteckning').props.onPress();
  });
  expect(texts(r)).toContain('Skriv vad som hände innan du sparar.');

  await ReactTestRenderer.act(() => input(r, 'Datum').props.onChangeText('2026-11-20'));
  await ReactTestRenderer.act(() => input(r, 'Vad hände').props.onChangeText('Chefen bad mig ändra siffrorna i rapporten.'));
  await ReactTestRenderer.act(async () => {
    await byText(r, '📎 Bifoga bild (0/3)').props.onPress();
  });
  expect(launchImageLibrary).toHaveBeenCalledWith(expect.objectContaining({ includeBase64: true, maxWidth: 1280 }));

  await ReactTestRenderer.act(async () => {
    await byText(r, 'Spara anteckning').props.onPress();
  });
  const stored = JSON.parse((await AsyncStorage.getItem(NOTES_KEY))!);
  expect(stored[0]).toMatchObject({ date: '2026-11-20', what: 'Chefen bad mig ändra siffrorna i rapporten.', images: ['data:image/jpeg;base64,QUJD'] });
  expect(texts(r)).toContain('Sparat på din telefon.');

  await ReactTestRenderer.act(() => byText(r, 'Dela som text').props.onPress());
  const message = (shareSpy.mock.calls[0][0] as any).message as string;
  expect(message).toContain('Datum: 2026-11-20');
  expect(message).not.toContain('base64'); // bilder skickas inte med
  await ReactTestRenderer.act(() => r.unmount());
});

test('notesToText sorterar på datum, och anteckningarna rensas med telefonens data', async () => {
  const text = notesToText([
    { id: '2', date: '2026-11-21', place: '', what: 'B', people: '', images: [], createdAt: 2 },
    { id: '1', date: '2026-11-20', place: 'Lagret', what: 'A', people: 'Kim', images: ['x'], createdAt: 1 },
  ]);
  expect(text.indexOf('Vad hände: A')).toBeLessThan(text.indexOf('Vad hände: B'));
  expect(text).toContain('(1 bild sparade på telefonen)');

  await AsyncStorage.setItem(NOTES_KEY, '[]');
  await clearLocalData();
  expect(await AsyncStorage.getItem(NOTES_KEY)).toBeNull();
});
