/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import WarningSignalsScreen from '../src/screens/WarningSignalsScreen';
import { SIGNALS } from '../src/data/vma';
import { easterSunday, formatTestAlarm, isHoliday, nextTestAlarm, testAlarmIn } from '../src/utils/testAlarm';
import { signalSchedule } from '../src/utils/warningSignal';
import { ALWAYS_FREE } from '../src/access/tiers';

jest.useFakeTimers();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useFocusEffect: jest.fn(),
}));

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

const ymd = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours()];

test('påsken och röda dagar', () => {
  expect(ymd(easterSunday(2026)).slice(0, 3)).toEqual([2026, 4, 5]);
  expect(ymd(easterSunday(2025)).slice(0, 3)).toEqual([2025, 4, 20]);
  expect(isHoliday(new Date(2026, 3, 6))).toBe(true); // annandag påsk
  expect(isHoliday(new Date(2026, 5, 20))).toBe(true); // midsommardagen
  expect(isHoliday(new Date(2026, 5, 1))).toBe(false);
});

test('provlarmet: första helgfria måndagen kl. 15.00', () => {
  expect(ymd(testAlarmIn(2026, 11))).toEqual([2026, 12, 7, 15]);
  expect(ymd(testAlarmIn(2026, 2))).toEqual([2026, 3, 2, 15]);
  // 6 juni 2022 var nationaldagen och en måndag – då flyttas provlarmet en vecka.
  expect(ymd(testAlarmIn(2022, 5))).toEqual([2022, 6, 13, 15]);
  expect(ymd(testAlarmIn(2033, 5))).toEqual([2033, 6, 13, 15]);
});

test('nästa provlarm från ett datum', () => {
  expect(ymd(nextTestAlarm(new Date(2026, 11, 2, 10)))).toEqual([2026, 12, 7, 15]);
  // Efter decemberlarmet kommer mars nästa år.
  expect(ymd(nextTestAlarm(new Date(2026, 11, 7, 16)))).toEqual([2027, 3, 1, 15]);
  // Medan larmet pågår räknas det som nästa.
  expect(ymd(nextTestAlarm(new Date(2026, 11, 7, 15, 1)))).toEqual([2026, 12, 7, 15]);
  expect(formatTestAlarm(new Date(2026, 11, 7, 15))).toBe('måndag 7 december 2026 kl. 15.00');
});

test('uppspelningen följer tidsmönstret exakt', () => {
  const vma = SIGNALS.find((s) => s.id === 'vma')!;
  const s = signalSchedule(vma.synth);
  expect(s).toHaveLength(6);
  expect(s[1]).toEqual({ on: 21000, off: 28000 });
  expect(signalSchedule(SIGNALS.find((x) => x.id === 'flyglarm')!.synth)).toHaveLength(15);
  expect(signalSchedule(SIGNALS.find((x) => x.id === 'faranover')!.synth)).toEqual([{ on: 0, off: 30000 }]);
  for (const sig of SIGNALS) for (const p of signalSchedule(sig.synth)) expect(p.off).toBeLessThanOrEqual(sig.synth.totalMs);
});

test('skärmen: alltid gratis, och "Detta är bara en uppspelning" syns medan signalen spelas', async () => {
  expect(ALWAYS_FREE).toContain('Warning Signals');
  let r!: ReactTestRenderer.ReactTestRenderer;
  const props = { navigation: { navigate: jest.fn() }, route: { key: 'k', name: 'Warning Signals' } } as unknown as React.ComponentProps<typeof WarningSignalsScreen>;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<WarningSignalsScreen {...props} />);
  });
  expect(texts(r)).toContain('Nästa provlarm');
  expect(texts(r)).not.toContain('Detta är bara en uppspelning');
  await ReactTestRenderer.act(async () => byLabel(r, 'Lyssna på Flyglarm, uppspelning').props.onPress());
  expect(texts(r)).toContain('Detta är bara en uppspelning');
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(61000);
  });
  expect(texts(r)).not.toContain('Detta är bara en uppspelning');
  await ReactTestRenderer.act(() => r.unmount());
});
