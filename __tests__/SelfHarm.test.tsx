/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import SelfHarmScreen from '../src/screens/SelfHarmScreen';

jest.useFakeTimers();

const navigation = { navigate: jest.fn() } as any;
const route = { key: 'x', name: 'Self-Harm' } as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);

const pressByText = async (r: ReactTestRenderer.ReactTestRenderer, label: string) => {
  const b = r.root.find(
    (n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0,
  );
  await ReactTestRenderer.act(() => b.props.onPress());
};

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<SelfHarmScreen navigation={navigation} route={route} />);
  });
  return r;
}

test('visar stödlinjer och frågar innan den ringer', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert');
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();

  expect(texts(r)).toEqual(expect.arrayContaining(['112', 'Självmordslinjen', '1177', 'BRIS']));

  const call112 = r.root.find((n) => n.props.accessibilityLabel === 'Ring 112' && typeof n.props.onPress === 'function');
  await ReactTestRenderer.act(() => call112.props.onPress());
  expect(alertSpy).toHaveBeenCalled();
  expect(openSpy).not.toHaveBeenCalled(); // ringer inte förrän man bekräftat

  const buttons = alertSpy.mock.calls[0][2]!;
  buttons.find((b) => b.text === 'Ring')!.onPress!();
  expect(openSpy).toHaveBeenCalledWith('tel:112');

  await ReactTestRenderer.act(() => r.unmount());
});

test('15-minuterstimern räknar ner och avslutas', async () => {
  const r = await render();
  await pressByText(r, 'Starta 15 minuter');
  expect(texts(r)).toContain('15:00');

  await ReactTestRenderer.act(() => jest.advanceTimersByTime(60_000));
  expect(texts(r)).toContain('14:00');

  await ReactTestRenderer.act(() => jest.advanceTimersByTime(14 * 60_000));
  expect(texts(r)).toContain('Du väntade ut 15 minuter. Det är starkt gjort. 💛');

  await ReactTestRenderer.act(() => r.unmount());
});

test('genvägar leder till andning och jordning, och artiklar går att öppna', async () => {
  const r = await render();
  await pressByText(r, 'Fyrkantsandning');
  expect(navigation.navigate).toHaveBeenCalledWith('Self-Help Exercises', { exercise: 'breathing' });

  await pressByText(r, 'Läs mer');
  expect(texts(r)).toContain('Varför skadar man sig själv?');
  await pressByText(r, 'Varför skadar man sig själv?');
  expect(texts(r).some((t) => t.startsWith('Många som skadar sig själva'))).toBe(true);

  await ReactTestRenderer.act(() => r.unmount());
});
