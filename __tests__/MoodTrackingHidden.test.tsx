/**
 * @format
 */

// Humördagboken kräver konto. Så länge ACCOUNTS_ENABLED är false (första versionen, beslut 2026-12-16) syns den
// ingenstans: inte på startsidan, inte i sökningen och inte som länk från andra skärmar. Skärmen och koden finns kvar.

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { ACCOUNT_ONLY_ROUTES, ACCOUNTS_ENABLED, isRouteShown } from '../src/auth/accounts';
import { TOOL_GROUPS } from '../src/data/toolGroups';
import { SEARCH_EXCLUDED } from '../src/data/searchExtras';
import { TOPICS } from '../src/data/conditions';
import { buildIndex, search } from '../src/search/searchIndex';
import MentalHealthScreen from '../src/screens/MentalHealthScreen';
import EducationalResourcesScreen from '../src/screens/EducationalResourcesScreen';
import LonelinessScreen from '../src/screens/LonelinessScreen';

let mockTier = 'premium';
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
  mockTier = 'premium';
});

const navigation = { navigate: jest.fn(), setOptions: jest.fn() } as any;
const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const mentionsMood = (r: ReactTestRenderer.ReactTestRenderer) => texts(r).some((t) => /humördagbok/i.test(t));

async function render(el: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(el);
  });
  return r;
}

test('första versionen har inga konton, och Humördagboken räknas som en skärm som kräver konto', () => {
  expect(ACCOUNTS_ENABLED).toBe(false);
  expect(ACCOUNT_ONLY_ROUTES).toContain('Mood Tracking');
  expect(isRouteShown('Mood Tracking')).toBe(false);
  expect(isRouteShown('Self-Help Exercises')).toBe(true);
});

test('startsidan visar inte Humördagboken, men resten av Må bättre finns kvar', () => {
  const tools = TOOL_GROUPS.flatMap((g) => g.tools);
  expect(tools.map((t) => t.route)).not.toContain('Mood Tracking');
  expect(tools.map((t) => t.title)).not.toContain('Humördagbok');
  const better = TOOL_GROUPS.find((g) => g.title === 'Må bättre')!;
  expect(better.tools.map((t) => t.route)).toEqual(['Self-Help Exercises', 'Stress Management', 'Educational Resources']);
});

test('sökningen hittar inte Humördagboken', () => {
  const index = buildIndex();
  expect(index.some((e) => e.route === 'Mood Tracking')).toBe(false);
  for (const q of ['humördagbok', 'humördagboken', 'humordagbok', 'dagbok']) {
    expect(search(q, { index }).hits.some((h) => h.route === 'Mood Tracking' || /humördagbok/i.test(h.title))).toBe(false);
  }
  expect(SEARCH_EXCLUDED).toContain('Mood Tracking');
});

test('Depression: länken är borta, de andra verktygen och artikeln finns kvar', async () => {
  const r = await render(<MentalHealthScreen navigation={navigation} route={{ key: 'x', name: 'Mental Health', params: { topic: 'depression' } } as any} />);
  expect(mentionsMood(r)).toBe(false);
  expect(texts(r)).toEqual(expect.arrayContaining(['Det här kan du göra nu', 'Guidad meditation', 'Små steg mot gemenskap', '📖 Läs: Nedstämdhet och depression']));
  await ReactTestRenderer.act(() => r.unmount());
});

test('Ätstörningar: länken och den tomma rubriken är borta, vägarna till hjälp finns kvar', async () => {
  const eating = TOPICS.find((t) => t.id === 'eating')!;
  const r = await render(<MentalHealthScreen navigation={navigation} route={{ key: 'x', name: 'Mental Health', params: { topic: 'eating' } } as any} />);
  expect(mentionsMood(r)).toBe(false);
  expect(texts(r)).not.toContain('Det här kan du göra nu');
  expect(texts(r)).toEqual(expect.arrayContaining(['Sök hjälp', 'Stödlinjer', ...eating.seekHelp.map((s) => `• ${s}`)]));
  await ReactTestRenderer.act(() => r.unmount());
});

test('inget ämne i Psykisk ohälsa länkar till Humördagboken', async () => {
  for (const topic of TOPICS) {
    const r = await render(<MentalHealthScreen navigation={navigation} route={{ key: 'x', name: 'Mental Health', params: { topic: topic.id } } as any} />);
    expect(mentionsMood(r)).toBe(false);
    await ReactTestRenderer.act(() => r.unmount());
  }
});

test('artikeln Nedstämdhet och depression har ingen länk till Humördagboken', async () => {
  const r = await render(<EducationalResourcesScreen navigation={navigation} route={{ key: 'e', name: 'Educational Resources', params: { articleId: 'depression' } } as any} />);
  expect(texts(r)).toContain('Nedstämdhet och depression');
  expect(mentionsMood(r)).toBe(false);
  await ReactTestRenderer.act(() => r.unmount());
});

test('Ensamhet nämner inte Humördagboken, varken med Premium eller gratis', async () => {
  let r = await render(<LonelinessScreen navigation={navigation} route={{ key: 'x', name: 'Loneliness' } as any} />);
  expect(texts(r)).toContain('Små steg idag');
  expect(texts(r)).not.toContain('Följ hur du mår');
  expect(mentionsMood(r)).toBe(false);
  await ReactTestRenderer.act(() => r.unmount());

  mockTier = 'free';
  r = await render(<LonelinessScreen navigation={navigation} route={{ key: 'x', name: 'Loneliness' } as any} />);
  expect(texts(r)).toContain('Små steg och tankar som hjälper ingår i Premium');
  expect(mentionsMood(r)).toBe(false);
  await ReactTestRenderer.act(() => r.unmount());
});
