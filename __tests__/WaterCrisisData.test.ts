/**
 * @format
 */

import {
  KOMMUNER,
  TYPES,
  WATER_SITES,
  boundsFor,
  drinkLabel,
  findKommun,
  isTechnicalWater,
  searchKommuner,
  siteDistance,
  siteQuery,
  sitesForKommun,
  sortSites,
  waterDirectionsUrl,
  type WaterSite,
} from '../src/data/waterCrisis';
import { distanceMeters } from '../src/utils/location';

const site = (p: Partial<WaterSite>): WaterSite => ({
  id: p.id ?? 'x',
  kommun: 'Testby',
  namn: 'Plats',
  adress: 'Storgatan 1',
  ort: 'Testby',
  typ: 'tappstalle',
  dricksvatten: true,
  kostnad: 'Gratis',
  trygghetspunkt: false,
  kallaUrl: 'https://example.se',
  kontrollerad: '2026-12-09',
  anmarkning: '',
  lat: null,
  lng: null,
  ...p,
});

// Sergels torg, Stockholm.
const ME = { latitude: 59.33258, longitude: 18.0649 };

describe('data', () => {
  test('alla platser har giltiga fält', () => {
    const ids = WATER_SITES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of WATER_SITES) {
      expect(TYPES).toContain(s.typ);
      expect(s.kallaUrl).toMatch(/^https:\/\//);
      expect(s.kontrollerad).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect([true, false, null]).toContain(s.dricksvatten);
      expect(s.lat === null || typeof s.lat === 'number').toBe(true);
      expect(s.lng === null || typeof s.lng === 'number').toBe(true);
      // Varje plats hör till en riktig kommun.
      expect(findKommun(s.kommun)).toBeDefined();
    }
  });

  test('kommunlistan har Sveriges 290 kommuner med unika fyrsiffriga koder', () => {
    expect(KOMMUNER).toHaveLength(290);
    expect(new Set(KOMMUNER.map((k) => k.kod)).size).toBe(290);
    expect(new Set(KOMMUNER.map((k) => k.namn)).size).toBe(290);
    for (const k of KOMMUNER) {
      expect(k.kod).toMatch(/^\d{4}$/);
      expect(k.webbplats === null || /^https:\/\//.test(k.webbplats)).toBe(true);
    }
    expect(findKommun('Östhammar')?.kod).toBe('0382');
    expect(findKommun('gotland')?.kod).toBe('0980');
  });
});

describe('avstånd', () => {
  test('haversine ger rätt avstånd Stockholm–Göteborg (ca 398 km)', () => {
    const d = distanceMeters(59.33258, 18.0649, 57.70887, 11.97456);
    expect(d / 1000).toBeGreaterThan(395);
    expect(d / 1000).toBeLessThan(400);
  });

  test('samma punkt ger 0 m', () => {
    expect(distanceMeters(60, 15, 60, 15)).toBe(0);
  });

  test('siteDistance är null utan koordinater eller utan position', () => {
    expect(siteDistance(site({}), ME)).toBeNull();
    expect(siteDistance(site({ lat: 59.3, lng: 18 }), null)).toBeNull();
    expect(siteDistance(site({ lat: 59.33258, lng: 18.0649 }), ME)).toBe(0);
  });
});

describe('sortering', () => {
  const near = site({ id: 'near', namn: 'Öst', lat: 59.333, lng: 18.065 });
  const far = site({ id: 'far', namn: 'Alfa', lat: 59.4, lng: 18.2 });
  const noCoordsB = site({ id: 'b', namn: 'Björk' });
  const noCoordsA = site({ id: 'a', namn: 'Ån' });

  test('med position: närmast först, platser utan koordinater sist i bokstavsordning', () => {
    const order = sortSites([noCoordsA, far, noCoordsB, near], ME).map((r) => r.site.id);
    expect(order).toEqual(['near', 'far', 'b', 'a']);
  });

  test('utan position: svensk bokstavsordning (å, ä, ö sist)', () => {
    const order = sortSites([noCoordsA, near, far, noCoordsB]).map((r) => r.site.namn);
    expect(order).toEqual(['Alfa', 'Björk', 'Ån', 'Öst']);
  });

  test('avståndet följer med i resultatet', () => {
    const [first] = sortSites([far, near], ME);
    expect(first.site.id).toBe('near');
    expect(first.distance).toBeGreaterThan(0);
    expect(first.distance).toBeLessThan(100);
  });

  test('sitesForKommun filtrerar utan hänsyn till skiftläge', () => {
    const list = [site({ id: '1', kommun: 'Munkfors' }), site({ id: '2', kommun: 'Torsby' })];
    expect(sitesForKommun('munkfors', list).map((s) => s.id)).toEqual(['1']);
    expect(sitesForKommun(null, list)).toHaveLength(2);
  });

  test('kommunsökning: de som börjar med texten först', () => {
    const names = searchKommuner('BORG').map((k) => k.namn);
    expect(names[0]).toBe('Borgholm');
    expect(names).toEqual(expect.arrayContaining(['Göteborg', 'Helsingborg', 'Trelleborg', 'Vänersborg']));
    expect(names.every((n) => n.toLowerCase().includes('borg'))).toBe(true);
    expect(searchKommuner('')).toHaveLength(290);
  });
});

describe('navigeringslänkar', () => {
  const withCoords = site({ lat: 60.12345, lng: 17.54321 });
  const noCoords = site({ namn: 'Vattenkiosk Kommunförrådet', adress: 'Bergebyvägen 25', ort: 'Torsby' });

  test('Android öppnar Google Maps med koordinater', () => {
    expect(waterDirectionsUrl(withCoords, 'android')).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=60.12345,17.54321',
    );
  });

  test('iOS öppnar Apple Kartor med koordinater', () => {
    expect(waterDirectionsUrl(withCoords, 'ios')).toBe('https://maps.apple.com/?daddr=60.12345,17.54321');
  });

  test('utan koordinater används adress och ort som söktext, med svenska tecken kodade', () => {
    expect(siteQuery(noCoords)).toBe('Bergebyvägen 25, Torsby');
    expect(waterDirectionsUrl(noCoords, 'android')).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=Bergebyv%C3%A4gen%2025%2C%20Torsby',
    );
    expect(waterDirectionsUrl(noCoords, 'ios')).toBe('https://maps.apple.com/?daddr=Bergebyv%C3%A4gen%2025%2C%20Torsby');
  });

  test('utan adress används namn och ort', () => {
    expect(siteQuery(site({ namn: 'Hallarna', adress: '', ort: 'Munkfors' }))).toBe('Hallarna, Munkfors');
  });

  test('inget färdsätt är förvalt', () => {
    expect(waterDirectionsUrl(withCoords, 'android')).not.toContain('travelmode');
    expect(waterDirectionsUrl(withCoords, 'ios')).not.toContain('dirflg');
  });
});

describe('etiketter och karta', () => {
  test('dricksvatten ja/nej/okänt', () => {
    expect(drinkLabel(true)).toBe('ja');
    expect(drinkLabel(false)).toBe('nej');
    expect(drinkLabel(null)).toBe('okänt');
  });

  test('tekniskt vatten bara för vattenkiosk med dricksvatten: false', () => {
    expect(isTechnicalWater(site({ typ: 'vattenkiosk', dricksvatten: false }))).toBe(true);
    expect(isTechnicalWater(site({ typ: 'vattenkiosk', dricksvatten: null }))).toBe(false);
    expect(isTechnicalWater(site({ typ: 'tappstalle', dricksvatten: false }))).toBe(false);
  });

  test('boundsFor tar med platser med koordinater och positionen', () => {
    expect(boundsFor([site({})])).toBeNull();
    expect(boundsFor([site({ lat: 59, lng: 18 }), site({ lat: 60, lng: 17 })], ME)).toEqual([17, 59, 18.0649, 60]);
  });
});
