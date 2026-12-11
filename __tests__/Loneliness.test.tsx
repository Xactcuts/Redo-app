/**
 * @format
 */

import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import LonelinessScreen from '../src/screens/LonelinessScreen';

// Nivåer: testerna körs på högsta nivån, utom där gratisnivån prövas.
let mockTier = 'enterprise';
jest.mock('../src/access/EntitlementContext', () => {
  const { atLeast } = jest.requireActual('../src/access/tiers');
  return {
    useEntitlement: () => ({ tier: mockTier, source: 'dev', canOverride: false, setDevTier: () => {}, allows: (need: any) => atLeast(mockTier, need), hasAccess: () => true }),
  };
});
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => true }),
}));
afterEach(() => {
  mockTier = 'enterprise';
});


const navigation = { navigate: jest.fn() } as any;
const route = { key: 'x', name: 'Loneliness' } as any;

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);

test('visar anonyma samtal, gemenskap och små steg som går att bocka av', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<LonelinessScreen navigation={navigation} route={route} />);
  });

  expect(texts(r)).toEqual(expect.arrayContaining(['Jourhavande medmänniska', 'Äldrelinjen', 'Röda Korset']));

  // Webblänk öppnas direkt (inget samtal → ingen bekräftelse behövs)
  const web = r.root.find((n) => n.props.accessibilityLabel === 'Öppna webbplatsen för Röda Korset' && typeof n.props.onPress === 'function');
  await ReactTestRenderer.act(() => web.props.onPress());
  expect(openSpy).toHaveBeenCalledWith('https://www.rodakorset.se');

  // Bocka av två små steg
  const steps = r.root.findAll((n) => n.props.accessibilityRole === 'checkbox' && typeof n.props.onPress === 'function');
  await ReactTestRenderer.act(() => steps[0].props.onPress());
  await ReactTestRenderer.act(() => steps[1].props.onPress());
  expect(texts(r)).toContain('2 steg gjorda – det är värt att vara stolt över.');

  // Länk till humördagboken
  const mood = r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === 'Följ hur du mår').length > 0);
  await ReactTestRenderer.act(() => mood.props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Mood Tracking');

  await ReactTestRenderer.act(() => r.unmount());
});

test('gratis: stödlinjerna syns, verktygen kräver Premium', async () => {
  mockTier = 'free';
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(<LonelinessScreen navigation={navigation} route={route} />);
  });
  expect(texts(r)).toEqual(expect.arrayContaining(['Jourhavande medmänniska', 'Äldrelinjen', 'Röda Korset']));
  expect(texts(r)).toContain('Små steg, tankar som hjälper och humördagboken ingår i Premium');
  expect(texts(r)).not.toContain('Små steg idag');
  await ReactTestRenderer.act(() => r.unmount());
});
