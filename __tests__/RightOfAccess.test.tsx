/**
 * @format
 */

import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import RightOfAccessScreen from '../src/screens/RightOfAccessScreen';
import { ACCESS_LINKS, ACCESS_SECTIONS, FIRE_RULES } from '../src/data/rightOfAccess';
import { hasAccess, MODULE_TIER, TIER_PERKS, TIERS } from '../src/access/tiers';
import { TOOL_GROUPS } from '../src/screens/HomeScreen';

jest.useFakeTimers();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.type === 'string' && typeof n.props.children === 'string').map((n) => n.props.children as string);

test('gratis (beslut 2026-12-16), i Friluftsliv tillsammans med Isvett, och alla länkar går till https', () => {
  expect(MODULE_TIER['Right Of Access']).toBe('free');
  for (const t of TIERS) expect(hasAccess(t, 'Right Of Access')).toBe(true);
  expect(TIER_PERKS.premium).not.toMatch(/allemansrätt/i);
  const outdoor = TOOL_GROUPS.find((g) => g.title === 'Friluftsliv')!;
  expect(outdoor.tools.map((t) => t.route)).toEqual(expect.arrayContaining(['Ice Safety', 'Right Of Access']));
  for (const l of ACCESS_LINKS) expect(l.url.startsWith('https://')).toBe(true);
  expect(ACCESS_SECTIONS.find((s) => s.id === 'dogs')!.items[0]).toMatch(/1 mars och 20 augusti/);
});

test('skärmen visar vad som är tillåtet, eldningsreglerna och länken till eldningsförbuden', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<RightOfAccessScreen />);
  });
  const t = texts(r);
  expect(t).toContain('✅ Det här får du göra');
  expect(t).toContain('🔥 Eldning');
  for (const rule of FIRE_RULES) expect(t).toContain(`•  ${rule}`);
  const link = r.root.findAll((n) => n.props.accessibilityLabel === 'Öppna Eldningsförbud just nu – karta' && typeof n.props.onPress === 'function')[0];
  await ReactTestRenderer.act(async () => link.props.onPress());
  expect(openSpy).toHaveBeenCalledWith(ACCESS_LINKS[0].url);
});
