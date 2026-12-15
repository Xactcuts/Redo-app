/**
 * @format
 */

import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import TotalDefenceScreen, { NOT_LEGAL_ADVICE } from '../src/screens/TotalDefenceScreen';
import SourceCriticismScreen from '../src/screens/SourceCriticismScreen';
import { DUTY_TYPES, LINKS } from '../src/data/totalDefence';
import { CHECK_BEFORE_SHARE, TRUSTED } from '../src/data/sourceCriticism';
import { MODULE_TIER } from '../src/access/tiers';

jest.useFakeTimers();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

test('Premium (beslut 2026-12-15), och alla länkar går till https', () => {
  expect(MODULE_TIER['Total Defence']).toBe('premium');
  expect(MODULE_TIER['Source Criticism']).toBe('premium');
  for (const l of [...LINKS, ...TRUSTED]) expect(l.url.startsWith('https://')).toBe(true);
});

test('Totalförsvarsplikt: plikterna, krigsplaceringen, ingen juridisk rådgivning och länk till frivilliga', async () => {
  const navigate = jest.fn();
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  let r!: ReactTestRenderer.ReactTestRenderer;
  const props = { navigation: { navigate }, route: { key: 'k', name: 'Total Defence' } } as unknown as React.ComponentProps<typeof TotalDefenceScreen>;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<TotalDefenceScreen {...props} />);
  });
  const t = texts(r);
  for (const d of DUTY_TYPES) expect(t).toContain(d.title);
  expect(t).toContain('Är jag krigsplacerad?');
  expect(t).toContain(NOT_LEGAL_ADVICE);
  await ReactTestRenderer.act(async () => byLabel(r, 'Öppna Plikt- och prövningsverket').props.onPress());
  expect(openSpy).toHaveBeenCalledWith('https://www.pliktverket.se');
  const more = r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === 'Vill du göra mer?').length > 0);
  await ReactTestRenderer.act(async () => more.props.onPress());
  expect(navigate).toHaveBeenCalledWith('Volunteering', { category: 'defence' });
});

test('Källkritik: alla kontrollfrågor i ordning och de pålitliga källorna', async () => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<SourceCriticismScreen {...({ navigation: { navigate: jest.fn() } } as unknown as React.ComponentProps<typeof SourceCriticismScreen>)} />);
  });
  const t = texts(r);
  const idx = CHECK_BEFORE_SHARE.map((q) => t.indexOf(q));
  expect(idx.every((i) => i >= 0)).toBe(true);
  expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  for (const s of TRUSTED) expect(byLabel(r, `Öppna ${s.title}`)).toBeTruthy();
});
