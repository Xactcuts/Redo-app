/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import CrisisManagementScreen from '../src/screens/CrisisManagementScreen';
import { CRISIS_LINES, PHASES, ROLES } from '../src/data/crisisManagement';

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


jest.useFakeTimers();

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);

async function render(params?: { role?: 'fellow' | 'colleague' | 'manager' }) {
  const props = { route: { key: 'k', name: 'Crisis Management', params }, navigation: { navigate: jest.fn() } } as any;
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<CrisisManagementScreen {...props} />);
  });
  return r;
}

beforeEach(() => jest.clearAllMocks());

test('varje roll har steg i alla fyra faser och unika rubriker', () => {
  expect(ROLES.map((r) => r.id)).toEqual(['fellow', 'colleague', 'manager']);
  for (const role of ROLES) {
    for (const p of PHASES) {
      const steps = role.phases[p.id].steps;
      expect(steps.length).toBeGreaterThanOrEqual(3);
      expect(new Set(steps.map((s) => s.title)).size).toBe(steps.length);
    }
  }
});

test('man väljer roll och fas och ser stegen', async () => {
  const r = await render();
  expect(texts(r)).toContain('Välj ett alternativ ovan för att se stegen.');
  await ReactTestRenderer.act(() => byLabel(r, 'Medmänniska: Vän, anhörig, granne eller förbipasserande').props.onPress());
  expect(texts(r)).toContain('Stanna kvar');
  expect(texts(r)).toContain('💬 Du kan säga');
  await ReactTestRenderer.act(() => byText(r, 'Veckorna efter').props.onPress());
  expect(texts(r)).toContain('Lägg märke till riktningen');
  expect(texts(r)).not.toContain('På arbetsplatsen');
  await ReactTestRenderer.act(() => r.unmount());
});

test('chefen får anmälan, förberedelser och kontaktvägar på jobbet', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render({ role: 'manager' });
  expect(texts(r)).toContain('Anmäl till Arbetsmiljöverket');
  expect(texts(r)).toContain('Förbered er i förväg');
  expect(texts(r)).toContain('På arbetsplatsen');
  await ReactTestRenderer.act(() => byLabel(r, 'Öppna webbplatsen för Anmäl till Arbetsmiljöverket').props.onPress());
  expect(openSpy).toHaveBeenCalledWith(expect.stringContaining('av.se/arbetsmiljoarbete-och-inspektioner/arbetsgivarens-ansvar-for-arbetsmiljon/'));
  await ReactTestRenderer.act(() => r.unmount());
});

test('byte av roll börjar om från första fasen', async () => {
  const r = await render({ role: 'colleague' });
  await ReactTestRenderer.act(() => byText(r, 'Längre sikt').props.onPress());
  expect(texts(r)).toContain('Uppmärksamma årsdagen');
  await ReactTestRenderer.act(() => byLabel(r, 'Chef: Du har ansvar för personal').props.onPress());
  expect(texts(r)).toContain('Säkerhet och larm');
  await ReactTestRenderer.act(() => r.unmount());
});

test('vidare hjälp kan ringas, och 112 frågar först', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const r = await render();
  for (const h of CRISIS_LINES) expect(texts(r)).toContain(h.title);
  await ReactTestRenderer.act(() => byLabel(r, 'Ring Brottsofferjouren').props.onPress());
  expect(alertSpy).toHaveBeenCalledWith('Ringa Brottsofferjouren?', expect.any(String), expect.any(Array));
  await ReactTestRenderer.act(() => byLabel(r, 'Ring 112 om någon är skadad eller i fara').props.onPress());
  expect(alertSpy).toHaveBeenLastCalledWith('Ringa 112?', expect.any(String), expect.any(Array));
  await ReactTestRenderer.act(() => r.unmount());
});

test('fällbara avsnitt öppnas, varningstecken och myter finns', async () => {
  const r = await render();
  await ReactTestRenderer.act(() => byText(r, 'Varningstecken – sök hjälp').props.onPress());
  expect(texts(r).some((t) => t.includes('efter ungefär en månad'))).toBe(true);
  await ReactTestRenderer.act(() => byText(r, 'Myter och fakta').props.onPress());
  expect(texts(r).some((t) => t.includes('psykologisk debriefing'))).toBe(true);
  await ReactTestRenderer.act(() => r.unmount());
});

test('hjälplinjen har samma nummer som 1177 anger', () => {
  const { HELPLINES } = require('../src/data/support');
  expect(HELPLINES.find((h: { title: string }) => h.title === 'Hjälplinjen').tel).toBe('90390');
  expect(CRISIS_LINES.find((h) => h.title === 'Hjälplinjen')!.tel).toBe('90390');
});

test('gratis: medarbetare är öppet, chefens stöd kräver Premium', async () => {
  mockTier = 'free';
  let r = await render({ role: 'manager' });
  expect(texts(r)).toContain('Stödet för chefer ingår i Premium');
  await ReactTestRenderer.act(() => r.unmount());
  r = await render({ role: 'colleague' });
  expect(texts(r)).not.toContain('Stödet för chefer ingår i Premium');
  await ReactTestRenderer.act(() => r.unmount());
});
