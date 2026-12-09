/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import LostScreen from '../src/screens/LostScreen';
import { CHILD_CARDS, LOST_LINKS, STOP_STEPS } from '../src/data/lost';
import { ALWAYS_FREE, MODULE_TIER } from '../src/access/tiers';
import { TOOL_GROUPS } from '../src/screens/HomeScreen';

jest.useFakeTimers();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);
const tab = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => n.props.accessibilityRole === 'tab' && typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);

const render = async (params?: { tab?: 'adult' | 'child' }) => {
  const navigate = jest.fn();
  const props = { navigation: { navigate }, route: { key: 'k', name: 'Lost', params } } as unknown as React.ComponentProps<typeof LostScreen>;
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<LostScreen {...props} />);
  });
  return { r, navigate };
};

test('alltid gratis, i Friluftsliv, och länkarna går till https', () => {
  expect(MODULE_TIER.Lost).toBe('free');
  expect(ALWAYS_FREE).toContain('Lost');
  expect(TOOL_GROUPS.find((g) => g.title === 'Friluftsliv')!.tools.map((t) => t.route)).toContain('Lost');
  for (const l of LOST_LINKS) expect(l.url.startsWith('https://')).toBe(true);
  expect(STOP_STEPS.map((s) => s.emoji).join('')).toBe('STOP');
});

test('vuxenläget visar STOP och 112-knappen frågar innan den ringer', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const { r, navigate } = await render();
  const t = texts(r);
  expect(t).toContain('Stanna – STOP');
  expect(t).toContain('Om någon annan är försvunnen');
  const call = r.root.findAll((n) => n.props.accessibilityLabel === 'Ring 112 – du eller någon annan har gått vilse' && typeof n.props.onPress === 'function')[0];
  await ReactTestRenderer.act(async () => call.props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa 112?', expect.any(String), expect.any(Array));
  const mountain = r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === 'Fjällsäkerhet').length > 0);
  await ReactTestRenderer.act(async () => mountain.props.onPress());
  expect(navigate).toHaveBeenCalledWith('Mountain Safety');
});

test('barnläget har stora kort, och kan öppnas direkt', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const { r } = await render({ tab: 'child' });
  for (const c of CHILD_CARDS) expect(texts(r)).toContain(c.title);
  expect(texts(r)).toContain('Krama ett träd');
  await ReactTestRenderer.act(async () => tab(r, 'Vuxen').props.onPress());
  expect(texts(r)).not.toContain('Krama ett träd');
  const link = r.root.findAll((n) => n.props.accessibilityLabel === `Öppna ${LOST_LINKS[1].title}` && typeof n.props.onPress === 'function')[0];
  await ReactTestRenderer.act(async () => link.props.onPress());
  expect(openSpy).toHaveBeenCalledWith(LOST_LINKS[1].url);
});
