/**
 * @format
 */

import React from 'react';
import { AppState, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  TEXT_PAIRS,
  contrast,
  darkColors,
  lightColors,
  msUntilNextSwitch,
  palettes,
  resolveScheme,
  signal,
  themeForTime,
  tintedSurface,
  type Colors,
} from '../src/theme';
import { APPEARANCE_KEY, ThemeProvider, useTheme } from '../src/ThemeContext';
import AppearancePicker from '../src/components/AppearancePicker';
import { FEELINGS } from '../src/data/feelings';
import { ALARM_SPECS } from '../src/alarm/alarmTexts';

jest.useFakeTimers();

const at = (h: number, m: number) => new Date(2026, 11, 1, h, m, 0, 0);

beforeEach(async () => {
  await AsyncStorage.clear();
});

// ---- Tidsgränserna -----------------------------------------------------------------------------

test('ljust 07:00–20:59, mörkt 21:00–06:59', () => {
  expect(themeForTime(at(6, 59))).toBe('dark');
  expect(themeForTime(at(7, 0))).toBe('light');
  expect(themeForTime(at(20, 59))).toBe('light');
  expect(themeForTime(at(21, 0))).toBe('dark');
  expect(themeForTime(at(0, 0))).toBe('dark');
  expect(themeForTime(at(12, 0))).toBe('light');
});

test('tid till nästa byte', () => {
  expect(msUntilNextSwitch(at(6, 59))).toBe(60_000);
  expect(msUntilNextSwitch(at(20, 59))).toBe(60_000);
  expect(msUntilNextSwitch(at(21, 0))).toBe(10 * 3600_000); // till 07:00 nästa dag
  expect(msUntilNextSwitch(at(7, 0))).toBe(14 * 3600_000);
});

test('valen under Utseende', () => {
  expect(resolveScheme('auto', 'light', at(22, 0))).toBe('dark');
  expect(resolveScheme('system', 'light', at(22, 0))).toBe('light');
  expect(resolveScheme('system', 'dark', at(12, 0))).toBe('dark');
  expect(resolveScheme('system', null, at(22, 0))).toBe('dark'); // telefonen säger inget: efter tid
  expect(resolveScheme('light', 'dark', at(23, 0))).toBe('light');
  expect(resolveScheme('dark', 'light', at(12, 0))).toBe('dark');
});

// ---- Kontrast --------------------------------------------------------------------------------------

test.each(['light', 'dark'] as const)('all text har minst 4,5:1 i kontrast – %s tema', (scheme) => {
  const c = palettes[scheme];
  const fails = TEXT_PAIRS.map(([fg, bg]) => ({ fg, bg, ratio: contrast(c[fg] as string, c[bg] as string) })).filter((p) => p.ratio < 4.5);
  expect(fails).toEqual([]);
});

test('rött används för SOS och larm och klarar kontrasten', () => {
  expect(lightColors.danger).toBe('#C62828');
  expect(darkColors.dangerLine).toBe('#E04848');
  for (const c of [lightColors, darkColors]) expect(contrast(c.onDanger, c.danger)).toBeGreaterThanOrEqual(4.5);
});

test('signalfärgerna (HLR-takten) har vit text med god kontrast', () => {
  for (const k of ['red', 'blue', 'amber', 'green'] as const) expect(contrast(signal.onSignal, signal[k])).toBeGreaterThanOrEqual(4.5);
});

test('känslokorten går att läsa i båda teman', () => {
  for (const c of [lightColors, darkColors] as Colors[]) {
    for (const f of FEELINGS) {
      const bg = tintedSurface(f.color, c);
      expect(contrast(c.text, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.muted, bg)).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test('larmskärmen för inrymning är alltid mörk, oavsett tema', () => {
  expect(ALARM_SPECS.shelter.background).toBe('#000000');
  expect(ALARM_SPECS.shelter.dim).toBe(true);
  expect(contrast(ALARM_SPECS.shelter.text, ALARM_SPECS.shelter.background)).toBeGreaterThanOrEqual(4.5);
});

// ---- Byte medan appen är öppen -----------------------------------------------------------------------

function Probe() {
  const { scheme } = useTheme();
  return <Text testID="scheme">{scheme}</Text>;
}
const shown = (r: ReactTestRenderer.ReactTestRenderer) => r.root.findByProps({ testID: 'scheme' }).props.children;

test('temat byts direkt när klockan passerar 21:00 och 07:00', async () => {
  jest.setSystemTime(at(20, 59));
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
  });
  expect(shown(r)).toBe('light');
  await ReactTestRenderer.act(async () => jest.advanceTimersByTime(61_000));
  expect(shown(r)).toBe('dark');
  await ReactTestRenderer.act(async () => jest.advanceTimersByTime(10 * 3600_000));
  expect(shown(r)).toBe('light');
  await ReactTestRenderer.act(() => r.unmount());
});

test('kontrolleras igen när appen kommer tillbaka från bakgrunden', async () => {
  jest.setSystemTime(at(12, 0));
  const listeners: ((s: string) => void)[] = [];
  const spy = jest.spyOn(AppState, 'addEventListener').mockImplementation((_e, cb) => {
    listeners.push(cb as (s: string) => void);
    return { remove: jest.fn() } as any;
  });
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
  });
  expect(shown(r)).toBe('light');
  // Telefonen har sovit och timern har inte hunnit gå – klockan är nu 22.
  jest.setSystemTime(at(22, 0));
  await ReactTestRenderer.act(async () => listeners.forEach((l) => l('active')));
  expect(shown(r)).toBe('dark');
  spy.mockRestore();
  await ReactTestRenderer.act(() => r.unmount());
});

test('Utseende: valet sparas lokalt och gäller direkt', async () => {
  jest.setSystemTime(at(12, 0));
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <ThemeProvider>
        <AppearancePicker />
        <Probe />
      </ThemeProvider>,
    );
  });
  const option = (label: string) => r.root.find((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function');
  expect(option('Automatiskt efter tid (07–21)').props.accessibilityState).toEqual({ selected: true });
  await ReactTestRenderer.act(async () => option('Alltid mörkt').props.onPress());
  expect(shown(r)).toBe('dark');
  expect(await AsyncStorage.getItem(APPEARANCE_KEY)).toBe('dark');
  await ReactTestRenderer.act(() => r.unmount());

  // Nästa start: det sparade valet läses in.
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
  });
  expect(shown(r)).toBe('dark');
  await ReactTestRenderer.act(() => r.unmount());
});
