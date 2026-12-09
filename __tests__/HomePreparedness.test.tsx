/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomePreparednessScreen from '../src/screens/HomePreparednessScreen';
import { ALL_ITEM_IDS, CATEGORIES, EVAC_ITEM_IDS, POWER_PHASES, supplyNeeds, weekNeeds } from '../src/data/preparedness';
import { LOCAL_PREFIXES } from '../src/data/userData';

jest.useFakeTimers();

// Samma användarobjekt vid varje rendering, precis som i appen.
jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: { uid: 'u1' }, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const navigation = { navigate: jest.fn() } as any;
const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render(tab?: 'list' | 'calc' | 'power' | 'long' | 'war') {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <HomePreparednessScreen navigation={navigation} route={{ key: 'k', name: 'Home Preparedness', params: tab ? { tab } : undefined } as any} />,
    );
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('punkterna har unika id och sparas med ett prefix som rensas', () => {
  expect(new Set(ALL_ITEM_IDS).size).toBe(ALL_ITEM_IDS.length);
  expect(CATEGORIES.map((c) => c.id)).toEqual(expect.arrayContaining(['water', 'food', 'heat', 'comms', 'hygiene', 'medicine', 'pay']));
  expect(LOCAL_PREFIXES).toContain('homePrep:');
});

test('vatten och kontanter räknas för en vecka', () => {
  expect(weekNeeds(2, 1)).toEqual({ people: 3, waterMin: 63, waterMax: 105, cash: 2000 });
  expect(weekNeeds(1, 0).waterMax).toBe(35);
});

test('kalkylatorn räknar vatten, energi och kontanter, och visar djuren', async () => {
  expect(supplyNeeds({ adults: 2, children: 1, dogs: 0, cats: 0, days: 7 })).toEqual(
    expect.objectContaining({ waterMin: 63, waterMax: 105, kcalMin: 32900, kcalMax: 60200, cash: 2000, pets: 0 }),
  );
  const r = await render('calc');
  expect(texts(r)).toEqual(expect.arrayContaining(['💧 Vatten: 42–70 liter', `🍞 Energi: ca ${(25000).toLocaleString('sv-SE')}–${(39000).toLocaleString('sv-SE')} kcal`]));
  await ReactTestRenderer.act(() => byLabel(r, 'Fler barn').props.onPress());
  expect(texts(r)).toContain('💧 Vatten: 63–105 liter');
  await ReactTestRenderer.act(() => byLabel(r, '3 dagar').props.onPress());
  expect(texts(r)).toContain('💧 Vatten: 27–45 liter');
  expect(texts(r)).toContain('Det här behöver ni för 3 dagar');
  await ReactTestRenderer.act(() => byLabel(r, 'Färre vuxna').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Färre vuxna').props.onPress()); // minst en vuxen
  expect(texts(r)).toContain(`💵 Kontanter: ${(1000).toLocaleString('sv-SE')} kr`);
  expect(texts(r).some((t) => t.startsWith('🐾'))).toBe(false);
  await ReactTestRenderer.act(() => byLabel(r, 'Fler katter').props.onPress());
  expect(texts(r)).toContain('🐾 Djuren: mat och vatten för minst 7 dagar');
  await ReactTestRenderer.act(() => r.unmount());
});

test('checklistan länkar till kalkylatorn', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Hur mycket behöver ni?').props.onPress());
  expect(texts(r)).toContain('Ert hushåll');
  await ReactTestRenderer.act(() => r.unmount());
});

test('strömavbrott: tre skeden och råd om kolmonoxid och levande ljus', async () => {
  expect(POWER_PHASES.map((p) => p.when)).toEqual(['Första timmen', 'Första dygnet', 'Flera dygn']);
  const r = await render('power');
  expect(texts(r).some((t) => t.includes('Kontrollera säkringarna'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, 'Värme utan el').props.onPress());
  expect(texts(r).some((t) => t.includes('kolmonoxid'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, 'Brandrisk – levande ljus').props.onPress());
  expect(texts(r).some((t) => t.includes('innan du somnar'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});

test('evakueringsväskan bockas av och sparas med eget prefix', async () => {
  expect(new Set(EVAC_ITEM_IDS).size).toBe(EVAC_ITEM_IDS.length);
  expect(EVAC_ITEM_IDS.some((id) => ALL_ITEM_IDS.includes(id))).toBe(false);
  expect(LOCAL_PREFIXES).toContain('evacBag:');
  const r = await render('war');
  expect(texts(r)).toContain(`0 av ${EVAC_ITEM_IDS.length} klara`);
  await ReactTestRenderer.act(() => byText(r, 'Papper och pengar').props.onPress());
  await ReactTestRenderer.act(async () => byLabel(r, 'Id-kort eller pass för alla i familjen').props.onPress());
  expect(JSON.parse((await AsyncStorage.getItem('evacBag:u1'))!)).toEqual(['evdocs1']);
  await ReactTestRenderer.act(() => r.unmount());
});

test('husdjurskategorin har papper och vem som tar hand om djuret', () => {
  const pets = CATEGORIES.find((c) => c.id === 'pets')!;
  expect(pets.items.map((i) => i.label)).toEqual(
    expect.arrayContaining(['Vaccinationsintyg och sällskapsdjurspass, om djuret har ett', 'En person som kan ta hand om djuret om du inte kan komma hem']),
  );
});

test('bockar av punkter och minns dem nästa gång', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Vatten').props.onPress());
  await ReactTestRenderer.act(async () => byLabel(r, 'Dricksvatten i dunkar eller flaskor för en vecka').props.onPress());
  expect(texts(r)).toContain(`1 av ${ALL_ITEM_IDS.length} klara`);
  expect(JSON.parse((await AsyncStorage.getItem('homePrep:u1'))!)).toEqual(['water1']);
  await ReactTestRenderer.act(() => r.unmount());

  const again = await render();
  expect(texts(again)).toContain(`1 av ${ALL_ITEM_IDS.length} klara`);
  await ReactTestRenderer.act(async () => byText(again, 'Nollställ checklistan').props.onPress());
  expect(texts(again)).toContain(`0 av ${ALL_ITEM_IDS.length} klara`);
  expect(await AsyncStorage.getItem('homePrep:u1')).toBeNull();
  await ReactTestRenderer.act(() => again.unmount());
});

test('långvarig kris visar scenarier och leder till andningsövning', async () => {
  const r = await render('long');
  await ReactTestRenderer.act(() => byText(r, 'Långvarigt strömavbrott').props.onPress());
  expect(texts(r).some((t) => t.includes('Lyssna på P4'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, 'Oro och psykisk påfrestning').props.onPress());
  await ReactTestRenderer.act(() => byText(r, 'Lugna kroppen med en andningsövning').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Self-Help Exercises', { exercise: 'breathing' });
  await ReactTestRenderer.act(() => r.unmount());
});

test('larm och krig: signaler, skyddsrum och samtal frågar först', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const r = await render('war');
  expect(texts(r)).toContain('Flyglarm');
  expect(texts(r)).toContain('Korta signaler i en minut.');
  await ReactTestRenderer.act(() => byText(r, 'Skyddsrum').props.onPress());
  await ReactTestRenderer.act(() => byLabel(r, 'Hitta närmaste skyddsrum').props.onPress());
  expect(openSpy).toHaveBeenCalledWith(expect.stringContaining('bra-att-veta-om-skyddsrum'));
  await ReactTestRenderer.act(() => byLabel(r, 'Ring 113 13 för information vid kris').props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa 113 13?', expect.any(String), expect.any(Array));
  await ReactTestRenderer.act(() => r.unmount());
});
