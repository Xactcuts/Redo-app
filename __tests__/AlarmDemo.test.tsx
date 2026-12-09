/**
 * @format
 */

import React from 'react';
import { Alert, Linking, NativeModules, PermissionsAndroid, Platform, Vibration } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AlarmCenterScreen from '../src/alarm/screens/AlarmCenterScreen';
import AlarmScreen, { DIM_BRIGHTNESS } from '../src/alarm/screens/AlarmScreen';
import AlarmBuildingScreen from '../src/alarm/screens/AlarmBuildingScreen';
import HiddenEntryTitle, { HIDDEN_PRESS_MS } from '../src/alarm/HiddenEntry';
import { ALARM_SPECS, confirmText, notificationBody, notificationTitle, resultText } from '../src/alarm/alarmTexts';
import { NotAllowedError, demoBackend } from '../src/alarm/backend';
import { BUILDINGS, buildingNames, joinNames, totalRecipients } from '../src/alarm/buildings';
import { alarmUrl, parseAlarmUrl, sendDemoAlarm } from '../src/alarm/notifier';
import { allowedBuildingIds, canAlarm } from '../src/alarm/roles';
import { RESPONSE_RATE, SIMULATION_MS, createPeople, summarize } from '../src/alarm/simulation';
import { STORAGE, getAlarmState, loadAlarmDemo, resetAlarmDemo, setMembership } from '../src/alarm/store';
import { ALARM_TYPES, type AlarmType } from '../src/alarm/types';
import { contrast, signal } from '../src/theme';

jest.useFakeTimers();

const native = {
  notificationsEnabled: jest.fn(() => Promise.resolve(true)),
  schedule: jest.fn(() => Promise.resolve(true)),
  cancel: jest.fn(),
  setBrightness: jest.fn(),
  silence: jest.fn(() => Promise.resolve('settings')),
  fullScreenAllowed: jest.fn(() => Promise.resolve(true)),
  openFullScreenSettings: jest.fn(),
  releaseLockScreen: jest.fn(),
};

type R = ReactTestRenderer.ReactTestRenderer;
const texts = (r: R) => r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: R, label: string) => r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

const fetchMock = jest.fn();
(globalThis as any).fetch = fetchMock;

beforeEach(async () => {
  jest.clearAllMocks();
  resetAlarmDemo();
  await AsyncStorage.clear();
  NativeModules.AlarmDemo = undefined;
});

// ---- Texter och länk ---------------------------------------------------------------------------

test('notisen är alltid märkt DEMO och visar byggnad och plats', () => {
  for (const t of ALARM_TYPES) expect(notificationTitle(t).startsWith('DEMO – ')).toBe(true);
  expect(notificationTitle('shelter')).toBe('DEMO – Inrymningslarm');
  expect(ALARM_SPECS.shelter.headline).toBe('INRYMNINGSLARM');
  expect(notificationBody({ type: 'shelter', building: 'Ekbackens skola', place: 'Hus B, plan 2', message: 'Stanna inne' })).toBe(
    'INRYMNING – Sök skydd. Ekbackens skola, Hus B, plan 2. Stanna inne. Lås och barrikadera dörren. Tryck för att öppna.',
  );
  expect(ALARM_TYPES.map((t) => ALARM_SPECS[t].label)).toEqual(['Sök skydd', 'Utrym', 'Övning', 'Faran över']);
  for (const t of ALARM_TYPES) expect(contrast(signal.onSignal, ALARM_SPECS[t].centerColor)).toBeGreaterThanOrEqual(4.5);
});

test('länken i notisen bär byggnad och plats och kan bara öppna larmskärmen', () => {
  const url = alarmUrl({ id: '42', type: 'evacuate', message: 'Hus B & C', building: 'Stadshuset', place: 'Plan 4, kontor' });
  expect(parseAlarmUrl(url)).toEqual({ id: '42', type: 'evacuate', message: 'Hus B & C', building: 'Stadshuset', place: 'Plan 4, kontor' });
  expect(parseAlarmUrl('tel:112')).toBeNull();
  expect(parseAlarmUrl('mentalhealthapp://alarm-demo?id=1&type=fake')).toBeNull();
});

test('bekräftelse och resultat med rätt antal mottagare', () => {
  expect(confirmText('shelter', 'Ekbackens skola', 46)).toBe('Inrymningslarm till Ekbackens skola – 46 mottagare. Skicka?');
  expect(resultText('Björkdalens gymnasium', 87, '', 0)).toBe(
    'Skickat till Björkdalens gymnasium – 87 mottagare (simulerat). Den här telefonen berördes inte.',
  );
  expect(resultText('Ekbackens skola', 46, 'Ekbackens skola', 5)).toContain('Den här telefonen tillhör Ekbackens skola – larmet visas här om 5 sekunder.');
  expect(joinNames(['A', 'B', 'C'])).toBe('A, B och C');
  expect(totalRecipients(['ekbacken', 'stadshuset'])).toBe(46 + 64);
});

// ---- Byggnader, roller och simulering -------------------------------------------------------------

test('fem påhittade byggnader med 25–120 mottagare och platser', () => {
  expect(BUILDINGS.map((b) => b.name)).toEqual([
    'Ekbackens skola',
    'Björkdalens gymnasium',
    'Stadshuset',
    'Solgårdens äldreboende',
    'Kulturhuset',
  ]);
  for (const b of BUILDINGS) {
    expect(b.recipients).toBeGreaterThanOrEqual(25);
    expect(b.recipients).toBeLessThanOrEqual(120);
    expect(b.places.length).toBeGreaterThanOrEqual(2);
  }
});

test('rektorn kan bara larma sin skola – även om någon försöker gå förbi', () => {
  expect(allowedBuildingIds('safetyChief')).toHaveLength(5);
  expect(allowedBuildingIds('principalEkbacken')).toEqual(['ekbacken']);
  expect(canAlarm('principalEkbacken', 'stadshuset')).toBe(false);
  expect(() => demoBackend.send({ roleId: 'principalEkbacken', buildingIds: ['ekbacken', 'stadshuset'], type: 'shelter', delayS: 0 })).toThrow(NotAllowedError);
  expect(getAlarmState().statuses).toEqual({});
  expect(getAlarmState().log).toEqual([]);
});

test('simulerade mottagare: ungefär 95 % svarar inom 30 sekunder', () => {
  const people = createPeople('kulturhuset', 112, 1234);
  expect(people).toHaveLength(112);
  expect(createPeople('kulturhuset', 112, 1234)).toEqual(people); // samma frö, samma förlopp
  const done = summarize(people, SIMULATION_MS);
  expect(done.total).toBe(112);
  expect(done.safe / done.total).toBeGreaterThan(RESPONSE_RATE - 0.08);
  expect(done.waiting).toBeGreaterThan(0);
  expect(summarize(people, -1).safe).toBe(0);
  const mid = summarize(people, 15000).safe;
  expect(mid).toBeGreaterThan(10);
  expect(mid).toBeLessThan(done.safe);
  // Den egna telefonen räknas in och svarar först när användaren trycker.
  const withMe = createPeople('ekbacken', 46, 1, true);
  expect(withMe).toHaveLength(46);
  expect(withMe[0].self).toBe(true);
  expect(summarize(withMe, SIMULATION_MS, true).safe - summarize(withMe, SIMULATION_MS, false).safe).toBe(1);
});

test('utskicket: lägesbild per byggnad, logg och om telefonen berörs', () => {
  setMembership(['ekbacken']);
  const a = demoBackend.send({ roleId: 'safetyChief', buildingIds: ['bjorkdalen'], type: 'shelter', delayS: 0 }, 1000);
  expect(a.dispatch.touchesPhone).toBe(false);
  expect(a.recipients).toBe(87);
  const b = demoBackend.send({ roleId: 'safetyChief', buildingIds: ['ekbacken', 'stadshuset'], type: 'evacuate', place: 'Ekbackens skola: Matsalen', delayS: 5 }, 2000);
  expect(b.dispatch.touchesPhone).toBe(true);
  expect(b.phoneBuildingIds).toEqual(['ekbacken']);
  const { statuses, log } = getAlarmState();
  expect(Object.keys(statuses).sort()).toEqual(['bjorkdalen', 'ekbacken', 'stadshuset']);
  expect(statuses.ekbacken.people.some((p) => p.self)).toBe(true);
  expect(statuses.stadshuset.people.some((p) => p.self)).toBe(false);
  expect(statuses.ekbacken.deliverAt).toBe(7000);
  expect(log.map((l) => [l.roleTitle, buildingNames(l.buildingIds), l.type])).toEqual([
    ['Kommunens säkerhetschef', 'Ekbackens skola och Stadshuset', 'evacuate'],
    ['Kommunens säkerhetschef', 'Björkdalens gymnasium', 'shelter'],
  ]);
  // Faran över behåller siffrorna.
  demoBackend.send({ roleId: 'safetyChief', buildingIds: ['bjorkdalen'], type: 'allClear', delayS: 0 }, 3000);
  expect(getAlarmState().statuses.bjorkdalen.allClearAt).toBe(3000);
  expect(getAlarmState().statuses.bjorkdalen.people).toHaveLength(87);
});

test('tillhörighet och logg sparas lokalt och läses in igen', async () => {
  setMembership(['solgarden', 'kulturhuset']);
  demoBackend.send({ roleId: 'safetyChief', buildingIds: ['kulturhuset'], type: 'drill', delayS: 0 }, 1);
  await Promise.resolve();
  expect(JSON.parse((await AsyncStorage.getItem(STORAGE.membership))!)).toEqual(['solgarden', 'kulturhuset']);
  resetAlarmDemo();
  await loadAlarmDemo();
  expect(getAlarmState().membership).toEqual(['solgarden', 'kulturhuset']);
  expect(getAlarmState().log).toHaveLength(1);
});

// ---- Bevakningscentralen ---------------------------------------------------------------------------

async function renderCenter() {
  const navigation = { navigate: jest.fn() } as any;
  let r!: R;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<AlarmCenterScreen navigation={navigation} route={{ key: 'c', name: 'Alarm Center' } as any} />);
  });
  return { r, navigation };
}

async function confirm(alertSpy: jest.SpyInstance) {
  const buttons = alertSpy.mock.calls.at(-1)![2] as { text: string; onPress?: () => void }[];
  await ReactTestRenderer.act(async () => buttons.find((b) => b.text === 'Skicka larm')!.onPress!());
}

test('larm till en byggnad som telefonen inte tillhör: inget händer på telefonen', async () => {
  NativeModules.AlarmDemo = native;
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const { r, navigation } = await renderCenter();
  expect(texts(r)).toContain('Den här telefonen tillhör ingen byggnad');
  await ReactTestRenderer.act(async () => byLabel(r, 'Telefonen tillhör Ekbackens skola').props.onPress());
  expect(texts(r)).toContain('Den här telefonen tillhör: Ekbackens skola');

  await ReactTestRenderer.act(async () => byLabel(r, 'Larma Björkdalens gymnasium').props.onPress());
  await ReactTestRenderer.act(async () => byLabel(r, 'Skicka larm').props.onPress());
  expect(alertSpy).toHaveBeenLastCalledWith('Skicka DEMO-larm?', expect.stringContaining('Inrymningslarm till Björkdalens gymnasium – 87 mottagare. Skicka?'), expect.any(Array));
  expect(getAlarmState().log).toHaveLength(0); // inget skickat före bekräftelsen
  await confirm(alertSpy);

  expect(texts(r)).toContain('Skickat till Björkdalens gymnasium – 87 mottagare (simulerat). Den här telefonen berördes inte.');
  expect(native.schedule).not.toHaveBeenCalled();
  expect(navigation.navigate).not.toHaveBeenCalled();
  expect(fetchMock).not.toHaveBeenCalled();
  expect(openSpy).not.toHaveBeenCalled();

  // Lägesbilden stiger under ungefär 30 sekunder.
  await ReactTestRenderer.act(async () => jest.advanceTimersByTime(SIMULATION_MS + 1000));
  expect(texts(r)).toEqual(expect.arrayContaining(['Björkdalens gymnasium', 'Mottagare', 'I säkerhet', 'Har inte svarat', '87']));
  await ReactTestRenderer.act(async () => byLabel(r, 'Lägesbild Björkdalens gymnasium').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Alarm Building', { buildingId: 'bjorkdalen' });
  expect(texts(r)).toContain('Kommunens säkerhetschef');
  await ReactTestRenderer.act(() => r.unmount());
});

test('larm till telefonens byggnad: notisen schemaläggs med byggnad och plats', async () => {
  NativeModules.AlarmDemo = native;
  const os = Platform.OS;
  const version = Platform.Version;
  Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
  Object.defineProperty(Platform, 'Version', { value: 34, configurable: true });
  jest.spyOn(PermissionsAndroid, 'request').mockResolvedValue('granted');
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  try {
    setMembership(['ekbacken']);
    const { r } = await renderCenter();
    await ReactTestRenderer.act(async () => byLabel(r, 'Larma Ekbackens skola').props.onPress());
    await ReactTestRenderer.act(async () => byLabel(r, 'Plats Hus B, plan 2').props.onPress());
    await ReactTestRenderer.act(async () => byLabel(r, 'Skicka larm').props.onPress());
    expect(alertSpy).toHaveBeenLastCalledWith('Skicka DEMO-larm?', expect.stringContaining('Inrymningslarm till Ekbackens skola – 46 mottagare. Skicka?'), expect.any(Array));
    await confirm(alertSpy);
    expect(native.schedule).toHaveBeenCalledWith(
      'DEMO – Inrymningslarm',
      expect.stringContaining('Ekbackens skola, Hus B, plan 2.'),
      'Bevakningen',
      expect.stringContaining('building=Ekbackens%20skola&place=Hus%20B%2C%20plan%202'),
      0,
    );
    expect(texts(r).some((t) => t.includes('Den här telefonen tillhör Ekbackens skola – larmet visas här nu.'))).toBe(true);
    await ReactTestRenderer.act(() => r.unmount());
  } finally {
    Object.defineProperty(Platform, 'OS', { value: os, configurable: true });
    Object.defineProperty(Platform, 'Version', { value: version, configurable: true });
  }
});

test('utan inbyggd modul öppnas larmskärmen i appen efter fördröjningen', async () => {
  const alarm = { id: '7', type: 'shelter' as AlarmType, sentAt: 7, deliverAt: 5007 };
  const open = jest.fn();
  expect(await sendDemoAlarm(alarm, 5, open)).toBe('inApp');
  jest.advanceTimersByTime(5000);
  expect(open).toHaveBeenCalled();
});

test('rektorns roll: andra byggnader är låsta och syns inte i lägesbild eller logg', async () => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  demoBackend.send({ roleId: 'safetyChief', buildingIds: ['stadshuset'], type: 'shelter', delayS: 0 }, Date.now());
  const { r } = await renderCenter();
  expect(r.root.findAll((n) => n.props.accessibilityLabel === 'Lägesbild Stadshuset' && typeof n.props.onPress === 'function')).toHaveLength(1);
  await ReactTestRenderer.act(async () => byLabel(r, 'Rektor Ekbackens skola').props.onPress());
  const locked = byLabel(r, 'Larma Stadshuset');
  expect(locked.props.accessibilityState).toEqual({ checked: false, disabled: true });
  expect(locked.props.disabled).toBe(true);
  const lockedIds = new Set(
    r.root
      .findAll((n) => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith('Larma ') && n.props.disabled === true)
      .map((n) => n.props.accessibilityLabel),
  );
  expect([...lockedIds].sort()).toEqual(['Larma Björkdalens gymnasium', 'Larma Kulturhuset', 'Larma Solgårdens äldreboende', 'Larma Stadshuset']);
  expect(r.root.findAll((n) => n.props.accessibilityLabel === 'Lägesbild Stadshuset')).toHaveLength(0);
  expect(texts(r)).toContain('Inga larm skickade än.');
  // "Välj alla i rollen" väljer bara skolan.
  await ReactTestRenderer.act(async () => byLabel(r, 'Välj alla i rollen').props.onPress());
  expect(texts(r)).toContain('Skicka larm – 46 mottagare');
  await ReactTestRenderer.act(() => r.unmount());
});

test('lägesbilden för en byggnad listar påhittade personer, de som inte har svarat först', async () => {
  setMembership(['ekbacken']);
  demoBackend.send({ roleId: 'safetyChief', buildingIds: ['ekbacken'], type: 'shelter', delayS: 0 }, Date.now());
  let r!: R;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <AlarmBuildingScreen navigation={{} as any} route={{ key: 'b', name: 'Alarm Building', params: { buildingId: 'ekbacken' } } as any} />,
    );
  });
  await ReactTestRenderer.act(async () => jest.advanceTimersByTime(SIMULATION_MS + 1000));
  const labels = [
    ...new Set(
      r.root
        .findAll((n) => typeof n.props.accessibilityLabel === 'string' && /: (I säkerhet|Har inte svarat)$/.test(n.props.accessibilityLabel))
        .map((n) => n.props.accessibilityLabel as string),
    ),
  ];
  // Listan ritar bara de första raderna i testmiljön – de som inte har svarat ligger först.
  expect(labels.length).toBeGreaterThanOrEqual(10);
  const firstSafe = labels.findIndex((l) => l.endsWith('I säkerhet'));
  expect(firstSafe).toBeGreaterThan(0); // minst den egna telefonen har inte svarat
  expect(labels.slice(firstSafe).every((l) => l.endsWith('I säkerhet'))).toBe(true);
  expect(texts(r)).toEqual(expect.arrayContaining(['Ekbackens skola', '46', 'Simulerad lägesbild med påhittade personer (DEMO).']));
  await ReactTestRenderer.act(() => r.unmount());
});

// ---- Larmskärmen ------------------------------------------------------------------------------------

async function renderAlarm(type: AlarmType, extra: { message?: string; building?: string; place?: string } = {}) {
  const navigation = { goBack: jest.fn() } as any;
  let r!: R;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <AlarmScreen navigation={navigation} route={{ key: 'a', name: 'Alarm Demo', params: { id: '99', type, ...extra } } as any} />,
    );
  });
  return { r, navigation };
}

test('inrymning: mörk skärm, låg ljusstyrka, byggnad och plats, och "I säkerhet" räknas', async () => {
  NativeModules.AlarmDemo = native;
  const vib = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
  const { r } = await renderAlarm('shelter', { building: 'Ekbackens skola', place: 'Hus B, plan 2' });
  expect(texts(r)).toEqual(expect.arrayContaining(['INRYMNINGSLARM', 'Ekbackens skola · Hus B, plan 2', 'INRYMNING – Sök skydd.', 'Var tyst.', 'DEMO']));
  expect(native.setBrightness).toHaveBeenCalledWith(DIM_BRIGHTNESS);
  expect(vib).toHaveBeenCalledWith(150);

  await ReactTestRenderer.act(async () => byLabel(r, 'Sätt telefonen på ljudlöst').props.onPress());
  expect(texts(r).some((s) => s.includes('Ge appen tillgång till Stör ej'))).toBe(true);

  await ReactTestRenderer.act(() => byLabel(r, 'Jag är i säkerhet').props.onPress());
  expect(getAlarmState().selfSafe['99']).toBeDefined();
  expect(texts(r)).toContain('✓ Du har rapporterat: I säkerhet');

  await ReactTestRenderer.act(() => r.unmount());
  expect(native.setBrightness).toHaveBeenLastCalledWith(-1);
  expect(native.releaseLockScreen).toHaveBeenCalled();
});

test('utrymning och faran över har egna texter', async () => {
  NativeModules.AlarmDemo = native;
  jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
  const ev = await renderAlarm('evacuate');
  expect(texts(ev.r)).toEqual(expect.arrayContaining(['UTRYMNINGSLARM', 'Använd inte hissen.', 'Jag har lämnat byggnaden']));
  expect(native.setBrightness).not.toHaveBeenCalled();
  await ReactTestRenderer.act(() => ev.r.unmount());
  const ok = await renderAlarm('allClear');
  expect(texts(ok.r)).toEqual(expect.arrayContaining(['FARAN ÖVER', 'Du kan lämna ditt skydd.']));
  await ReactTestRenderer.act(() => byLabel(ok.r, 'Stäng larmskärmen').props.onPress());
  expect(ok.navigation.goBack).toHaveBeenCalled();
  await ReactTestRenderer.act(() => ok.r.unmount());
});

test('den dolda vägen: hålla inne rubriken i 2 sekunder', async () => {
  const onOpen = jest.fn();
  let r!: R;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<HiddenEntryTitle title="Inställningar" onOpen={onOpen} />);
  });
  const p = r.root.findByProps({ testID: 'hidden-alarm-entry' });
  expect(p.props.delayLongPress).toBe(HIDDEN_PRESS_MS);
  expect(p.props.onPress).toBeUndefined();
  await ReactTestRenderer.act(() => p.props.onLongPress());
  expect(onOpen).toHaveBeenCalled();
  await ReactTestRenderer.act(() => r.unmount());
});

test('centralen varnar om larmet inte får tända skärmen', async () => {
  NativeModules.AlarmDemo = { ...native, fullScreenAllowed: jest.fn(() => Promise.resolve(false)) };
  const { r } = await renderCenter();
  expect(texts(r)).toContain('Larmet kan inte tända skärmen');
  await ReactTestRenderer.act(() => byLabel(r, 'Tillåt fullskärmslarm').props.onPress());
  expect(native.openFullScreenSettings).toHaveBeenCalled();
  await ReactTestRenderer.act(() => r.unmount());
});
