/**
 * @format
 */

import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ALWAYS_FREE,
  FEATURE_TIER,
  hasAccess,
  INNER_GATED,
  MODULE_TIER,
  TIER_LABEL,
  TIER_PERKS,
  TIER_RANK,
  TIERS,
  type Route,
} from '../src/access/tiers';
import { DEV_TIER_KEY, EntitlementProvider, parseStoredTier, StaticEntitlement, useEntitlement } from '../src/access/EntitlementContext';
import RequireTier, { withTier } from '../src/components/RequireTier';
import { LOCAL_PREFIXES } from '../src/data/userData';

jest.useFakeTimers();

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn(), canGoBack: () => true }),
}));

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];

async function render(el: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(el);
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

test('alla skärmar som registreras i App.tsx har en nivå', () => {
  // Jest körs från projektmappen. Projektet har inga typer för Node, därav require.
  const fs = require('fs') as { readFileSync: (file: string, enc: string) => string };
  const src = fs.readFileSync('App.tsx', 'utf8');
  const names = [...src.matchAll(/<Stack\.Screen name="([^"]+)"/g)].map((m) => m[1]);
  expect(names.length).toBeGreaterThan(20);
  for (const n of names) expect(MODULE_TIER).toHaveProperty([n]);
  // Och inga nivåer för skärmar som inte finns.
  expect(Object.keys(MODULE_TIER).sort()).toEqual([...new Set(names)].sort());
});

test('allt i ALWAYS_FREE är gratis och öppet på alla nivåer', () => {
  for (const r of ALWAYS_FREE) {
    expect(MODULE_TIER[r]).toBe('free');
    for (const t of TIERS) expect(hasAccess(t, r)).toBe(true);
  }
  expect(ALWAYS_FREE).toEqual(expect.arrayContaining(['Crisis Resources', 'Vulnerability', 'Self-Harm', 'Mental Health', 'Child Support', 'Substance Abuse']));
  // Spärrar inne i skärmar får aldrig ligga på en skärm i ALWAYS_FREE.
  for (const r of INNER_GATED) expect(ALWAYS_FREE).not.toContain(r);
});

test('hasAccess följer rangordningen free < premium < enterprise – nivån Plus finns inte', () => {
  expect(TIERS).toEqual(['free', 'premium', 'enterprise']);
  expect(TIERS.map((t) => TIER_RANK[t])).toEqual([0, 1, 2]);
  expect(Object.keys(TIER_LABEL).sort()).toEqual([...TIERS].sort());
  expect(Object.keys(TIER_PERKS).sort()).toEqual([...TIERS].sort());
  expect(Object.values(MODULE_TIER)).not.toContain('plus');
  expect(Object.values(FEATURE_TIER)).not.toContain('plus');
  const cases: [Route, boolean[]][] = [
    ['Mood Tracking', [false, true, true]],
    ['Trail Map', [false, true, true]],
    ['Safe Circle', [false, true, true]],
    ['Work Safety', [false, true, true]],
    ['Alarm Center', [false, false, true]],
    ['Home', [true, true, true]],
  ];
  for (const [route, expected] of cases) expect(TIERS.map((t) => hasAccess(t, route))).toEqual(expected);
  expect(FEATURE_TIER.crisisManager).toBe('premium');
});

test('Visselblåsning är gratis och ligger i ALWAYS_FREE', () => {
  expect(MODULE_TIER.Whistleblower).toBe('free');
  expect(ALWAYS_FREE).toContain('Whistleblower');
  for (const t of TIERS) expect(hasAccess(t, 'Whistleblower')).toBe(true);
});

test('Premium beskriver innehållet och skriver "stöd", aldrig "behandling"', () => {
  for (const word of ['Humördagbok', 'självhjälpsövningar', 'Min trygga krets', 'fjällkarta', 'Friluftsliv', 'ledarskap', 'före och efter arbetet']) {
    expect(TIER_PERKS.premium).toContain(word);
  }
  for (const text of Object.values(TIER_PERKS)) expect(text.toLowerCase()).not.toContain('behandling');
  expect(TIER_PERKS.premium).toContain('stöd');
  expect(TIER_PERKS.premium).not.toContain('Plus');
});

function PremiumScreen() {
  return <Text>Hemligt Premium-innehåll</Text>;
}
const Gated = withTier(PremiumScreen, 'Mood Tracking', 'humördagboken');

test('withTier visar UpgradePrompt för gratis på en Premium-skärm, och skärmen för Premium', async () => {
  let r = await render(<Gated />);
  expect(texts(r)).not.toContain('Hemligt Premium-innehåll');
  expect(texts(r)).toEqual(expect.arrayContaining(['Humördagboken ingår i Premium', 'Se Premium', 'Krisstöd, stödlinjer och SOS är alltid gratis.']));
  await ReactTestRenderer.act(() => byText(r, 'Se Premium').props.onPress());
  expect(mockNavigate).toHaveBeenCalledWith('Upgrade', { tier: 'premium' });
  await ReactTestRenderer.act(() => r.unmount());

  r = await render(
    <StaticEntitlement tier="premium">
      <Gated />
    </StaticEntitlement>,
  );
  expect(texts(r)).toContain('Hemligt Premium-innehåll');
  await ReactTestRenderer.act(() => r.unmount());
});

test('RequireTier spärrar bara sitt innehåll', async () => {
  const r = await render(
    <StaticEntitlement tier="free">
      <Text>Stödlinjer</Text>
      <RequireTier tier="premium" feature="stödet för chefer">
        <Text>Chefsstöd</Text>
      </RequireTier>
    </StaticEntitlement>,
  );
  expect(texts(r)).toEqual(expect.arrayContaining(['Stödlinjer', 'Stödet för chefer ingår i Premium']));
  expect(texts(r)).not.toContain('Chefsstöd');
  await ReactTestRenderer.act(() => r.unmount());
});

function ShowTier() {
  const { tier, setDevTier } = useEntitlement();
  return (
    <Text onPress={() => setDevTier('premium')} accessibilityRole="button">
      {`nivå:${tier}`}
    </Text>
  );
}

test('utvecklarnivån sparas lokalt, läses in igen och kan rensas', async () => {
  expect(LOCAL_PREFIXES).toContain('devTier:');
  let r = await render(
    <EntitlementProvider>
      <ShowTier />
    </EntitlementProvider>,
  );
  expect(texts(r)).toContain('nivå:free');
  await ReactTestRenderer.act(() => r.root.findByProps({ accessibilityRole: 'button' }).props.onPress());
  expect(texts(r)).toContain('nivå:premium');
  expect(await AsyncStorage.getItem(DEV_TIER_KEY)).toBe('premium');
  await ReactTestRenderer.act(() => r.unmount());

  r = await render(
    <EntitlementProvider>
      <ShowTier />
    </EntitlementProvider>,
  );
  expect(texts(r)).toContain('nivå:premium');
  await ReactTestRenderer.act(() => r.unmount());
});

test('ett sparat "plus" från före 2026-12-11 tolkas som Premium och skrivs om', async () => {
  expect(parseStoredTier('plus')).toBe('premium');
  expect(parseStoredTier('premium')).toBe('premium');
  expect(parseStoredTier('okänd')).toBeNull();
  expect(parseStoredTier(null)).toBeNull();

  await AsyncStorage.setItem(DEV_TIER_KEY, 'plus');
  const r = await render(
    <EntitlementProvider>
      <ShowTier />
    </EntitlementProvider>,
  );
  expect(texts(r)).toContain('nivå:premium');
  expect(await AsyncStorage.getItem(DEV_TIER_KEY)).toBe('premium');
  await ReactTestRenderer.act(() => r.unmount());
});
