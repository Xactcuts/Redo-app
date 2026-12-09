/**
 * @format
 */

import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import HelpSomeoneScreen from '../src/screens/HelpSomeoneScreen';
import { STEPS } from '../src/data/helpSomeone';
import { ALWAYS_FREE } from '../src/access/tiers';

const navigation = { navigate: jest.fn() } as any;
const route = { key: 'x', name: 'Help Someone' } as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<HelpSomeoneScreen navigation={navigation} route={route} />);
  });
  return r;
}

beforeEach(() => jest.clearAllMocks());

test('alltid gratis, och 112 med bekräftelse överst', async () => {
  expect(ALWAYS_FREE).toContain('Help Someone');
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const r = await render();
  await ReactTestRenderer.act(() => r.root.findByProps({ accessibilityLabel: 'Ring 112 vid akut fara' }).props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa 112?', expect.any(String), expect.any(Array));
  await ReactTestRenderer.act(() => r.unmount());
});

test('stegen: fråga rakt ut, "Du kan säga" och "Undvik", och akut steg vid fara', async () => {
  expect(STEPS.filter((s) => s.urgent)).toHaveLength(1);
  const r = await render();
  expect(texts(r)).toEqual(expect.arrayContaining(['Du kan säga', 'Undvik'])); // första steget öppet
  await ReactTestRenderer.act(() => byText(r, '❓  Fråga rakt ut').props.onPress());
  expect(texts(r)).toContain('"Har du haft tankar på att inte vilja leva?"');
  expect(texts(r).some((t) => t.includes('Att fråga ökar inte risken'))).toBe(true);
  expect(texts(r)).toEqual(expect.arrayContaining(['Självmordslinjen', 'Ta hand om dig själv efteråt']));
  await ReactTestRenderer.act(() => byText(r, 'Har något redan hänt? Så stöttar du efter en svår händelse ›').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Crisis Management');
  await ReactTestRenderer.act(() => r.unmount());
});

test('psykologisk första hjälp: fem steg, egen flik och länk till vanliga krisreaktioner', async () => {
  const { PFA_STEPS } = require('../src/data/helpSomeone') as typeof import('../src/data/helpSomeone');
  expect(PFA_STEPS.map((s) => s.title)).toEqual(['Trygghet', 'Lugn', 'Samhörighet', 'Tillit till egen förmåga', 'Hopp']);
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<HelpSomeoneScreen navigation={navigation} route={{ ...route, params: { tab: 'pfa' } }} />);
  });
  expect(texts(r)).toContain('Psykologisk första hjälp');
  expect(texts(r)).not.toContain('Orolig för någon?');
  await ReactTestRenderer.act(() => byText(r, 'Vanliga reaktioner efteråt – och när man ska söka hjälp ›').props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Mental Health', { topic: 'crisisReactions' });
  await ReactTestRenderer.act(() => byText(r, 'Tankar på självmord').props.onPress());
  expect(texts(r)).toContain('Orolig för någon?');
  await ReactTestRenderer.act(() => r.unmount());
});
