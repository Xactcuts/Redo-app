/**
 * @format
 */

import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import SituationScreen from '../src/screens/SituationScreen';
import { AIR_NOTE, SITUATION_DISCLAIMER, SITUATION_GROUPS } from '../src/data/situation';

jest.useFakeTimers();

const mockNavigate = jest.fn();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);

test('alla länkar börjar med https://, och officiella länkar ligger före övriga', () => {
  const links = SITUATION_GROUPS.flatMap((g) => g.links);
  for (const l of links) expect(l.url.startsWith('https://')).toBe(true);
  const firstOther = links.findIndex((l) => !l.official);
  const lastOfficial = links.map((l) => !!l.official).lastIndexOf(true);
  expect(lastOfficial).toBeLessThan(firstOther);
});

test('skärmen visar officiellt först, varningen under flyget och friskrivningen sist', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<SituationScreen {...({ navigation: { navigate: mockNavigate } } as unknown as React.ComponentProps<typeof SituationScreen>)} />);
  });
  const t = texts(r);
  expect(t.indexOf('Officiell information')).toBeLessThan(t.indexOf('Flyg i realtid'));
  expect(t.filter((x) => x === 'Officiell')).toHaveLength(3);
  expect(t.indexOf(AIR_NOTE)).toBeGreaterThan(t.indexOf('ADS-B Exchange'));
  expect(t[t.length - 1]).toBe(SITUATION_DISCLAIMER);

  const link = r.root.findAll((n) => n.props.accessibilityLabel === 'Öppna Flightradar24' && typeof n.props.onPress === 'function')[0];
  await ReactTestRenderer.act(async () => link.props.onPress());
  expect(openSpy).toHaveBeenCalledWith('https://www.flightradar24.com');

  const worry = r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === 'Känns det här oroande? Läs om oro för omvärlden ›').length > 0);
  await ReactTestRenderer.act(async () => worry.props.onPress());
  expect(mockNavigate).toHaveBeenCalledWith('Mental Health', { topic: 'worldWorry' });

  const check = r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === 'Innan du delar – kolla källan ›').length > 0);
  await ReactTestRenderer.act(async () => check.props.onPress());
  expect(mockNavigate).toHaveBeenCalledWith('Source Criticism');
});
