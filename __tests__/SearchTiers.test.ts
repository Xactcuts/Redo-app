import { ALWAYS_FREE } from '../src/access/tiers';
import { buildIndex, lockedTier, search } from '../src/search/searchIndex';

const index = buildIndex();
const byId = (id: string) => index.find((e) => e.id === id)!;

test('på gratisnivån är Premium-innehåll märkt', () => {
  expect(lockedTier(byId('screen:Family Plan'), 'free')).toBe('premium');
  expect(lockedTier(byId('screen:Trail Map'), 'free')).toBe('premium');
  // En flik med egen spärr i en öppen skärm.
  expect(lockedTier(byId('section:Self-Help Exercises:{"exercise":"meditation"}'), 'free')).toBe('premium');
  expect(lockedTier(byId('section:Winter Car:{"tab":"ev"}'), 'free')).toBe('premium');
  // Öppna delar i samma skärm.
  expect(lockedTier(byId('section:Self-Help Exercises:{"exercise":"breathing"}'), 'free')).toBeNull();
});

test('med Premium försvinner märkningen', () => {
  for (const e of index) expect(lockedTier(e, 'premium')).toBeNull();
});

test('krisinnehåll, stödlinjer och ALWAYS_FREE är aldrig låsta', () => {
  for (const e of index) {
    if (e.kind === 'line' || e.crisis) expect(lockedTier(e, 'free')).toBeNull();
    if (e.route && ALWAYS_FREE.includes(e.route) && !e.feature) expect(lockedTier(e, 'free')).toBeNull();
  }
});

test('låst innehåll visas ändå bland träffarna', () => {
  expect(search('familjens krisplan', { index }).hits[0].id).toBe('screen:Family Plan');
});
