/**
 * @format
 */

import React from 'react';
import { NativeModules, PermissionsAndroid, Platform } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReminderSettings from '../src/components/ReminderSettings';
import {
  AHEAD,
  REMINDERS,
  REMINDER_STORAGE_KEY,
  eveningBeforeTestAlarms,
  parseEnabled,
  parseReminderUrl,
  reminderUrl,
  upcoming,
  yearly,
} from '../src/data/reminders';
import { HAZARDS } from '../src/data/naturalHazards';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { syncReminders } from '../src/reminders/native';
import { nextTestAlarm } from '../src/utils/testAlarm';

jest.useFakeTimers();

const fs = require('fs') as { readFileSync: (file: string, enc: string) => string };
const APP = fs.readFileSync('App.tsx', 'utf8');

const sync = jest.fn().mockResolvedValue(true);
const notificationsEnabled = jest.fn().mockResolvedValue(true);
const originalOS = Platform.OS;
const setOS = (os: string) => Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os });
Object.defineProperty(Platform, 'Version', { configurable: true, get: () => 34 });

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  NativeModules.Reminders = { sync, notificationsEnabled };
  setOS('android');
});

afterAll(() => setOS(originalOS));

const ymdh = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours()];

test('påminnelserna har unika id, leder till skärmar som finns och lugna texter', () => {
  const ids = REMINDERS.map((r) => r.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const r of REMINDERS) {
    expect(APP).toContain(`<Stack.Screen name="${r.route}"`);
    expect(r.body).not.toMatch(/(^|\s)(fara|varning|akut)|!/i);
  }
  expect(LOCAL_PREFIXES).toContain('reminders:');
  expect(REMINDER_STORAGE_KEY.startsWith('reminders:')).toBe(true);
});

test('VMA: kvällen före varje provlarm kl. 18', () => {
  const from = new Date(2026, 11, 13, 12);
  const eves = eveningBeforeTestAlarms(from, 3);
  const test = nextTestAlarm(from);
  expect(test.getTime() - eves[0].getTime()).toBe(21 * 60 * 60 * 1000); // 18.00 kvällen före 15.00
  // Provlarmet i mars 2027 är måndag 1 mars – kvällen före är söndag 28 februari.
  expect(eves.map(ymdh)).toContainEqual([2027, 2, 28, 18]);
  for (let i = 1; i < eves.length; i++) expect(eves[i].getTime()).toBeGreaterThan(eves[i - 1].getTime());
  // Kvällen före har redan passerat, men provlarmet är kvar: nästa påminnelse gäller nästa provlarm.
  const late = eveningBeforeTestAlarms(new Date(2027, 1, 28, 19), 1)[0];
  expect(late.getFullYear() * 100 + late.getMonth()).toBeGreaterThan(202702);
});

test('årliga datum går över årsskiftet', () => {
  const next = yearly([0], 15, 10)(new Date(2026, 11, 13), 2);
  expect(next.map(ymdh)).toEqual([
    [2027, 1, 15, 10],
    [2028, 1, 15, 10],
  ]);
  const quarterly = yearly([2, 5, 8, 11], 1, 10)(new Date(2026, 11, 13), 4);
  expect(quarterly.map((d) => d.getMonth() + 1)).toEqual([3, 6, 9, 12]);
});

test('upcoming lägger bara in påslagna påminnelser, flera gånger framåt och i tidsordning', () => {
  const now = new Date(2026, 11, 13, 12);
  expect(upcoming([], now)).toEqual([]);
  const list = upcoming(['vma', 'iceCard'], now);
  expect(list).toHaveLength(AHEAD * 2);
  for (let i = 1; i < list.length; i++) expect(list[i].at).toBeGreaterThanOrEqual(list[i - 1].at);
  for (const x of list) {
    expect(x.at).toBeGreaterThan(now.getTime());
    expect(parseReminderUrl(x.url)).not.toBeNull();
  }
  expect(new Set(list.map((x) => x.key)).size).toBe(list.length);
});

test('länken i notisen och det sparade valet tål trasiga värden', () => {
  expect(parseReminderUrl(reminderUrl('iceCard'))).toBe('iceCard');
  expect(parseReminderUrl('redo://reminder?id=okand')).toBeNull();
  expect(parseReminderUrl('redo://alarm-demo?id=vma')).toBeNull();
  expect(parseEnabled('["vma","okand"]')).toEqual(['vma']);
  expect(parseEnabled('inte json')).toEqual([]);
  expect(parseEnabled(null)).toEqual([]);
});

test('av från början; att slå på frågar om notiser, sparar och lägger in påminnelsen', async () => {
  jest.spyOn(PermissionsAndroid, 'request').mockResolvedValue(PermissionsAndroid.RESULTS.GRANTED);
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<ReminderSettings />);
  });
  const sw = (title: string) => r.root.find((n) => n.props.accessibilityLabel === `Påminnelse: ${title}` && typeof n.props.onValueChange === 'function');
  for (const x of REMINDERS) expect(sw(x.title).props.value).toBe(false);

  await ReactTestRenderer.act(async () => sw('VMA-provlarm').props.onValueChange(true));
  expect(sw('VMA-provlarm').props.value).toBe(true);
  expect(JSON.parse((await AsyncStorage.getItem(REMINDER_STORAGE_KEY))!)).toEqual(['vma']);
  const scheduled = JSON.parse(sync.mock.calls.at(-1)[0]);
  expect(scheduled).toHaveLength(AHEAD);
  expect(scheduled[0].title).toBe('VMA-provlarm');

  await ReactTestRenderer.act(async () => sw('VMA-provlarm').props.onValueChange(false));
  expect(await AsyncStorage.getItem(REMINDER_STORAGE_KEY)).toBeNull();
  expect(JSON.parse(sync.mock.calls.at(-1)[0])).toEqual([]);
  await ReactTestRenderer.act(() => r.unmount());
});

test('nekade notiser: påminnelsen förblir av och användaren får veta varför', async () => {
  jest.spyOn(PermissionsAndroid, 'request').mockResolvedValue(PermissionsAndroid.RESULTS.DENIED);
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<ReminderSettings />);
  });
  const sw = r.root.find((n) => n.props.accessibilityLabel === 'Påminnelse: Testa brandvarnaren' && typeof n.props.onValueChange === 'function');
  await ReactTestRenderer.act(async () => sw.props.onValueChange(true));
  expect(sw.props.value).toBe(false);
  expect(sync).not.toHaveBeenCalled();
  const t = r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children);
  expect(t).toContain('Notiser är inte tillåtna för REDO. Du kan tillåta dem i telefonens inställningar.');
  await ReactTestRenderer.act(() => r.unmount());
});

test('iPhone och telefoner utan modulen: "Kommer snart" och inget schemaläggs', async () => {
  setOS('ios');
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<ReminderSettings />);
  });
  const t = r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children);
  expect(t).toContain('Kommer snart');
  expect(await syncReminders(['vma'])).toBe(false);
  expect(sync).not.toHaveBeenCalled();
  await ReactTestRenderer.act(() => r.unmount());
});

test('vid start läggs de sparade påminnelserna in igen – och tas bort om valet är raderat', async () => {
  await AsyncStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(['supplies']));
  await syncReminders();
  expect(JSON.parse(sync.mock.calls[0][0])[0].title).toBe('Se över hemberedskapen');
  await AsyncStorage.removeItem(REMINDER_STORAGE_KEY);
  await syncReminders();
  expect(JSON.parse(sync.mock.calls[1][0])).toEqual([]);
});

test('fästingar och TBE: 1 februari kl. 10, före säsongen, och öppnar händelsen i Väder och natur', () => {
  const r = REMINDERS.find((x) => x.id === 'ticks')!;
  expect(r.next(new Date(2026, 11, 13), 2).map(ymdh)).toEqual([
    [2027, 2, 1, 10],
    [2028, 2, 1, 10],
  ]);
  expect(r.route).toBe('Natural Hazards');
  const hazard = (r.params as { hazard: string }).hazard;
  expect(HAZARDS.some((h) => h.id === hazard)).toBe(true);
});

test('Beredskapsveckan: måndagen i vecka 39', () => {
  const r = REMINDERS.find((x) => x.id === 'supplies')!;
  // 2026: vecka 39 är 21–27 september (Länsstyrelsen Jämtland). 2027 räknas fram: 27 september.
  expect(r.next(new Date(2026, 0, 1), 2).map(ymdh)).toEqual([
    [2026, 9, 21, 10],
    [2027, 9, 27, 10],
  ]);
  // Brandvarnaren varje månad.
  const smoke = REMINDERS.find((x) => x.id === 'smokeAlarm')!;
  expect(smoke.next(new Date(2026, 11, 13), 3).map((d) => d.getMonth() + 1)).toEqual([1, 2, 3]);
});
