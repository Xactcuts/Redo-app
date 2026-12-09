/**
 * @format
 */

import React from 'react';
import { AppState, Linking, Vibration } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import Speech from '@mhpdev/react-native-speech';
import { VolumeManager } from 'react-native-volume-manager';
import WalkSafeScreen from '../src/screens/WalkSafeScreen';
import { Siren } from '../src/utils/siren';
import { ALARM_SPEECH, CALL_DELAY_MS, SPEECH_EVERY_MS } from '../src/data/walkSafe';

jest.useFakeTimers();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && (n.props.onPress || n.props.onLongPress))[0];

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<WalkSafeScreen />);
  });
  return r;
}

let openSpy: jest.SpyInstance;
beforeEach(() => {
  jest.clearAllMocks();
  openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
  jest.spyOn(Vibration, 'cancel').mockImplementation(() => {});
});

test('sirenen höjer volymen till max och återställer den efteråt', async () => {
  const s = new Siren();
  await s.start();
  expect(s.running).toBe(true);
  expect(VolumeManager.setVolume).toHaveBeenCalledWith(1, expect.objectContaining({ type: 'music' }));
  await s.stop();
  expect(s.running).toBe(false);
  expect(VolumeManager.setVolume).toHaveBeenLastCalledWith(0.4, expect.objectContaining({ type: 'music' }));
});

test('visar larmknapp och position innan larmet', async () => {
  const r = await render();
  expect(texts(r)).toContain('LARM');
  expect(texts(r)).toContain('N 59° 19,955′  E 018° 03,894′');
  await ReactTestRenderer.act(() => r.unmount());
});

test('larmet: röst, 112 öppnas efter några sekunder, och upprepning', async () => {
  const r = await render();
  await ReactTestRenderer.act(async () => byLabel(r, 'Larm – startar siren och ringer 112').props.onPress());
  expect(texts(r)).toContain('🚨 LARM PÅGÅR');
  expect(Speech.speak).toHaveBeenCalledWith(ALARM_SPEECH);
  expect(VolumeManager.setVolume).toHaveBeenCalledWith(1, expect.anything());
  expect(Vibration.vibrate).toHaveBeenCalled();
  expect(openSpy).not.toHaveBeenCalledWith('tel:112');

  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(CALL_DELAY_MS);
  });
  expect(openSpy).toHaveBeenCalledWith('tel:112');

  const spoken = (Speech.speak as jest.Mock).mock.calls.length;
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(SPEECH_EVERY_MS);
  });
  expect((Speech.speak as jest.Mock).mock.calls.length).toBeGreaterThan(spoken);
  await ReactTestRenderer.act(() => r.unmount());
  expect(VolumeManager.setVolume).toHaveBeenLastCalledWith(0.4, expect.anything());
});

test('positionen kan skickas via sms under larmet', async () => {
  const r = await render();
  await ReactTestRenderer.act(async () => byLabel(r, 'Larm – startar siren och ringer 112').props.onPress());
  await ReactTestRenderer.act(async () => byLabel(r, 'Skicka min position via sms').props.onPress());
  const url = openSpy.mock.calls.map((c) => c[0] as string).find((u) => u.startsWith('sms:'))!;
  expect(decodeURIComponent(url)).toContain('N 59° 19,955′');
  expect(decodeURIComponent(url)).toContain('openstreetmap.org');
  await ReactTestRenderer.act(() => r.unmount());
});

test('larmet stängs bara av genom att hålla inne', async () => {
  const r = await render();
  await ReactTestRenderer.act(async () => byLabel(r, 'Larm – startar siren och ringer 112').props.onPress());
  const stop = byLabel(r, 'Stäng av larmet');
  expect(stop.props.onPress).toBeUndefined();
  expect(stop.props.delayLongPress).toBe(2000);
  await ReactTestRenderer.act(async () => stop.props.onLongPress());
  expect(texts(r)).toContain('LARM');
  expect(Vibration.cancel).toHaveBeenCalled();
  expect(Speech.stop).toHaveBeenCalled();

  // Efter avstängning öppnas inte 112 längre.
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(CALL_DELAY_MS * 2);
  });
  expect(openSpy).not.toHaveBeenCalledWith('tel:112');
  await ReactTestRenderer.act(() => r.unmount());
});

test('sirenen tystnar när telefonappen tar över och startar igen efteråt', async () => {
  const listeners: ((s: string) => void)[] = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((_: string, cb: (s: string) => void) => {
    listeners.push(cb);
    return { remove: jest.fn() };
  }) as any);
  const r = await render();
  await ReactTestRenderer.act(async () => byLabel(r, 'Larm – startar siren och ringer 112').props.onPress());
  const before = (Speech.speak as jest.Mock).mock.calls.length;
  await ReactTestRenderer.act(async () => listeners.forEach((l) => l('background')));
  expect(Speech.stop).toHaveBeenCalled();
  await ReactTestRenderer.act(async () => listeners.forEach((l) => l('active')));
  expect((Speech.speak as jest.Mock).mock.calls.length).toBeGreaterThan(before);
  await ReactTestRenderer.act(() => r.unmount());
});
