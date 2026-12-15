/**
 * @format
 */

// Uppdelningen Gratis/Premium, beslut 2026-12-15 (gren tier-split). Se "Fördelning mellan nivåerna" i REDO_PLAN.md.
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { ALWAYS_FREE, FEATURE_TIER, hasAccess, INNER_GATED, MODULE_TIER, TIERS, type Route } from '../src/access/tiers';
import { StaticEntitlement } from '../src/access/EntitlementContext';
import { LockedLinkHint } from '../src/components/RequireTier';
import { CRISIS_ROUTES } from '../src/data/searchExtras';
import { TOPICS } from '../src/data/conditions';
import { ARTICLES } from '../src/data/articles';
import { isFreeArticle } from '../src/data/freeArticles';
import { buildIndex, lockedTier } from '../src/search/searchIndex';
import MentalHealthScreen from '../src/screens/MentalHealthScreen';
import EducationalResourcesScreen from '../src/screens/EducationalResourcesScreen';

jest.useFakeTimers();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => true }),
}));

const HINT = 'Ingår i Premium. Tryck för att se vad Premium ger.';

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);

async function render(el: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(el);
  });
  return r;
}

/** Gratismodulerna i beslutet: hemberedskap, vinterbilen, första hjälpen, barn och unga, psykisk hälsa och visselblåsning. */
const DECIDED_FREE: Route[] = [
  'Home Preparedness',
  'Winter Car',
  'First Aid',
  'Child Support',
  'Parent Support',
  'Emotion Exercises',
  'Mental Health',
  'Self-Harm',
  'Crisis Resources',
  'Whistleblower',
  // Punkt 2 i beslutet.
  'Water Crisis',
  'Shelter',
];

/** Flyttade från gratis till Premium. */
const MOVED_TO_PREMIUM: Route[] = [
  'Family Plan',
  'Stress Management',
  'Volunteering',
  'Total Defence',
  'Source Criticism',
  'Right Of Access',
  'Scams',
];

/** Gratis men inte i ALWAYS_FREE: appens ramverk och skärmar med Premium-delar inne i skärmen. */
const FREE_OUTSIDE_ALWAYS_FREE: Route[] = [
  'Login',
  'Home',
  'Settings',
  'Privacy Policy',
  'Upgrade',
  'Educational Resources',
  'Self-Help Exercises',
  'Mountain Safety',
  'Ice Safety',
  'Crisis Management',
];

test('de beslutade gratismodulerna är öppna på alla nivåer', () => {
  for (const r of DECIDED_FREE) {
    expect(MODULE_TIER[r]).toBe('free');
    for (const t of TIERS) expect(hasAccess(t, r)).toBe(true);
  }
});

test('Känsloövningar ligger i ALWAYS_FREE', () => {
  expect(ALWAYS_FREE).toContain('Emotion Exercises');
});

test('de sju flyttade skärmarna kräver Premium och ligger inte i ALWAYS_FREE', () => {
  expect(MOVED_TO_PREMIUM).toHaveLength(7);
  for (const r of MOVED_TO_PREMIUM) {
    expect(MODULE_TIER[r]).toBe('premium');
    expect(ALWAYS_FREE).not.toContain(r);
    expect(INNER_GATED).not.toContain(r);
    expect(TIERS.map((t) => hasAccess(t, r))).toEqual([false, true, true]);
  }
});

test('allt som är gratis ligger antingen i ALWAYS_FREE eller i den beslutade listan', () => {
  const free = (Object.keys(MODULE_TIER) as Route[]).filter((r) => MODULE_TIER[r] === 'free');
  for (const r of free) expect(ALWAYS_FREE.includes(r) || FREE_OUTSIDE_ALWAYS_FREE.includes(r)).toBe(true);
});

test('delarna inne i skärmarna: Elbil är Premium, Larma i fjällen och Om du går igenom isen är gratis', () => {
  // Bara de här delarna är spärrade. Andning, jordning, fliken Larma och Om du går igenom/Hjälpa någon har ingen nyckel och är gratis.
  expect(Object.keys(FEATURE_TIER).sort()).toEqual(
    ['articles', 'crisisManager', 'iceSafety', 'mountainAdvice', 'mountainPrep', 'parentPrep', 'selfHelpMeditation', 'selfHelpMuscle', 'winterCarEv'].sort(),
  );
  expect(FEATURE_TIER.winterCarEv).toBe('premium');
});

test('krisinnehållet i sökningen (CRISIS_ROUTES) låses aldrig', () => {
  for (const r of CRISIS_ROUTES) {
    expect(ALWAYS_FREE).toContain(r);
    for (const t of TIERS) expect(hasAccess(t, r)).toBe(true);
  }
});

test('LockedLinkHint visar Premium-märkning och förklaring för gratis, och inget för Premium', async () => {
  let r = await render(<LockedLinkHint route="Family Plan" />);
  expect(texts(r)).toEqual(expect.arrayContaining(['🔒 Premium', HINT]));
  await ReactTestRenderer.act(() => r.unmount());

  r = await render(
    <StaticEntitlement tier="premium">
      <LockedLinkHint route="Family Plan" />
    </StaticEntitlement>,
  );
  expect(texts(r)).not.toContain(HINT);
  await ReactTestRenderer.act(() => r.unmount());

  // Gratisskärmar får aldrig märkning.
  r = await render(<LockedLinkHint route="Water Crisis" />);
  expect(texts(r)).not.toContain(HINT);
  await ReactTestRenderer.act(() => r.unmount());
});

test('artiklarna från Psykisk ohälsa, terapi, söka hjälp och stötta någon är gratis – bara självkänsla kräver Premium, även i sökningen', () => {
  const linked = TOPICS.flatMap((t) => (t.articleId ? [t.articleId] : []));
  expect(linked.length).toBeGreaterThan(0);
  const free = [...linked, 'therapy', 'whenhelp', 'support'];
  for (const id of free) {
    expect(ARTICLES.some((a) => a.id === id)).toBe(true);
    expect(isFreeArticle(id)).toBe(true);
  }
  const locked = ARTICLES.filter((a) => !free.includes(a.id));
  expect(locked.map((a) => a.id)).toEqual(['selfesteem']);
  for (const a of locked) expect(isFreeArticle(a.id)).toBe(false);

  const index = buildIndex();
  const entry = (id: string) => index.find((e) => e.id === `article:${id}`)!;
  for (const id of free) expect(lockedTier(entry(id), 'free')).toBeNull();
  for (const a of locked) {
    expect(lockedTier(entry(a.id), 'free')).toBe('premium');
    expect(lockedTier(entry(a.id), 'premium')).toBeNull();
  }
});

test('Lär dig mer: gratisartikeln visas, en låst artikel visar UpgradePrompt, och listan märker de låsta', async () => {
  const navigation = { navigate: jest.fn(), setOptions: jest.fn() } as any;
  const free = ARTICLES.find((a) => isFreeArticle(a.id))!;
  const locked = ARTICLES.find((a) => !isFreeArticle(a.id))!;
  const routeFor = (articleId?: string) => ({ key: 'e', name: 'Educational Resources', params: articleId ? { articleId } : undefined }) as any;

  let r = await render(<EducationalResourcesScreen navigation={navigation} route={routeFor(free.id)} />);
  expect(texts(r)).toContain(free.body[0]);
  await ReactTestRenderer.act(() => r.unmount());

  r = await render(<EducationalResourcesScreen navigation={navigation} route={routeFor(locked.id)} />);
  expect(texts(r)).not.toContain(locked.body[0]);
  expect(texts(r)).toContain('Artikeln ingår i Premium');
  await ReactTestRenderer.act(() => r.unmount());

  r = await render(
    <StaticEntitlement tier="premium">
      <EducationalResourcesScreen navigation={navigation} route={routeFor(locked.id)} />
    </StaticEntitlement>,
  );
  expect(texts(r)).toContain(locked.body[0]);
  await ReactTestRenderer.act(() => r.unmount());

  r = await render(<EducationalResourcesScreen navigation={navigation} route={routeFor()} />);
  const labels = r.root.findAll((n) => typeof n.props.accessibilityLabel === 'string').map((n) => n.props.accessibilityLabel as string);
  expect(labels).toContain(`${locked.title} – kräver Premium`);
  expect(labels).toContain(free.title);
  await ReactTestRenderer.act(() => r.unmount());
});

test('Psykisk ohälsa märker länken till Hantera stress, och länken fungerar fortfarande', async () => {
  const navigation = { navigate: jest.fn(), setOptions: jest.fn() } as any;
  const topic = TOPICS.find((t) => t.tools.some((l) => l.route === 'Stress Management'))!;
  const r = await render(<MentalHealthScreen navigation={navigation} route={{ key: 'x', name: 'Mental Health', params: { topic: topic.id } } as any} />);
  expect(texts(r)).toContain(HINT);
  const tool = topic.tools.find((l) => l.route === 'Stress Management')!;
  const link = r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === tool.label).length > 0)[0];
  await ReactTestRenderer.act(() => link.props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('Stress Management', tool.params);
  await ReactTestRenderer.act(() => r.unmount());
});
