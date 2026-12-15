/**
 * @format
 */

import React from 'react';
import { Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import VolunteeringScreen, { groupOrgs, orderedCategories } from '../src/screens/VolunteeringScreen';
import { CATEGORIES, ORGS, SKILLS, suggestOrgs } from '../src/data/volunteering';
import { normalizeSkills } from '../src/data/volunteerSkills';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { ALWAYS_FREE, MODULE_TIER } from '../src/access/tiers';

jest.useFakeTimers();

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];

async function render(category?: 'search' | 'water') {
  let r!: ReactTestRenderer.ReactTestRenderer;
  const props = {
    navigation: { navigate: jest.fn() },
    route: { key: 'k', name: 'Volunteering', params: category ? { category } : undefined },
  } as unknown as React.ComponentProps<typeof VolunteeringScreen>;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<VolunteeringScreen {...props} />);
  });
  return r;
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('varje organisation har https-länk (utom FPF), minst en förmåga och en kategori som finns', () => {
  const skills = SKILLS.map((s) => s.id);
  const cats = CATEGORIES.map((c) => c.id);
  expect(new Set(ORGS.map((o) => o.id)).size).toBe(ORGS.length);
  // FPF saknar känd webbplats (fpf.se är ett fastighetsbolag) – se KONTROLLERA i volunteering.ts.
  expect(ORGS.filter((o) => !o.url).map((o) => o.id)).toEqual(['fpf']);
  for (const o of ORGS) {
    if (o.url) expect({ id: o.id, url: o.url.startsWith('https://') }).toEqual({ id: o.id, url: true });
    expect(o.skills.length).toBeGreaterThan(0);
    for (const s of o.skills) expect(skills).toContain(s);
    expect(cats).toContain(o.category);
  }
  expect(ORGS.filter((o) => o.ffo)).toHaveLength(18);
});

test('Premium (beslut 2026-12-15), och valen sparas lokalt under ett prefix som följer med vid export och radering', () => {
  expect(MODULE_TIER.Volunteering).toBe('premium');
  expect(MODULE_TIER.Situation).toBe('free');
  expect(ALWAYS_FREE).toContain('Situation');
  expect(LOCAL_PREFIXES).toContain('volunteerSkills:');
  expect(normalizeSkills(['hund', 'okänd', 'tid', 'hund'])).toEqual(['tid', 'hund']);
  expect(normalizeSkills('trasigt')).toEqual([]);
});

test('inga val visar alla, grupperade; en förvald kategori kommer först', () => {
  expect(groupOrgs([]).flatMap((g) => g.orgs)).toHaveLength(ORGS.length);
  expect(groupOrgs([]).map((g) => g.category.id)).toEqual(CATEGORIES.map((c) => c.id));
  expect(orderedCategories('water')[0].id).toBe('water');
  expect(groupOrgs([], 'water')[0].category.id).toBe('water');
  // Bara organisationer med träff, flest träffar först inom kategorin.
  const sea = groupOrgs(['bat', 'radio']).find((g) => g.category.id === 'water')!;
  expect(sea.orgs.every((o) => o.skills.some((s) => s === 'bat' || s === 'radio'))).toBe(true);
  expect(suggestOrgs(['dronare']).map((o) => o.id)).toEqual(['missing-people', 'srd']);
});

test('skärmen: val sparas, listan filtreras och länken öppnas utanför appen', async () => {
  const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const r = await render();
  expect(texts(r)).toContain(`Alla ${ORGS.length} organisationer`);

  await ReactTestRenderer.act(async () => byLabel(r, 'Hund').props.onPress());
  expect(JSON.parse((await AsyncStorage.getItem('volunteerSkills:guest'))!)).toEqual(['hund']);
  const dogOrgs = ORGS.filter((o) => o.skills.includes('hund'));
  expect(texts(r)).toContain(`${dogOrgs.length} organisationer passar dig`);
  expect(texts(r)).toContain('Svenska Brukshundklubben');
  expect(texts(r)).not.toContain('Frivilliga Radioorganisationen');
  expect(texts(r)).toContain('Frivillig försvarsorganisation');
  expect(texts(r)).toContain('Från 18 år');

  await ReactTestRenderer.act(async () => byLabel(r, 'Till webbplatsen för Svenska Brukshundklubben').props.onPress());
  expect(openSpy).toHaveBeenCalledWith('https://www.brukshundklubben.se');
  await ReactTestRenderer.act(() => r.unmount());
});

test('FPF visas utan knapp till webbplatsen', async () => {
  const r = await render();
  expect(texts(r)).toContain('Försvarets Personaltjänstförbund');
  expect(byLabel(r, 'Till webbplatsen för Försvarets Personaltjänstförbund')).toBeUndefined();
  expect(byLabel(r, 'Till webbplatsen för Svenska Brukshundklubben')).toBeDefined();
  await ReactTestRenderer.act(() => r.unmount());
});

test('förvald kategori från Sjöräddning visas först', async () => {
  const r = await render('water');
  const titles = texts(r).filter((t) => CATEGORIES.some((c) => c.title === t));
  expect(titles[0]).toBe('Till sjöss och vid vatten');
  await ReactTestRenderer.act(() => r.unmount());
});
