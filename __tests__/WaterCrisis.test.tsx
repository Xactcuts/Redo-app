/**
 * @format
 */

import React from 'react';
import { Alert, Linking, Platform } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from '@react-native-community/geolocation';
import WaterCrisisScreen, { waterKey } from '../src/screens/WaterCrisisScreen';
import WaterSiteScreen from '../src/screens/WaterSiteScreen';
import { MAP_LOAD_TIMEOUT_MS } from '../src/components/WaterMap';
import { ALWAYS_FREE, MODULE_TIER } from '../src/access/tiers';
import { SHARP_SCREENS } from '../src/screenTone';
import { LOCAL_PREFIXES } from '../src/data/userData';
import { TOOL_GROUPS } from '../src/screens/HomeScreen';
import { NO_MAP_OFFLINE, PLANNED_WARNING, TECHNICAL_WATER_WARNING, WATER_ADVICE, WATER_SITES, type WaterSite } from '../src/data/waterCrisis';
import { contrast, waterMarker } from '../src/theme';

jest.useFakeTimers();

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const pressable = (r: ReactTestRenderer.ReactTestRenderer, pred: (n: ReactTestRenderer.ReactTestInstance) => boolean) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && pred(n))[0];
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  pressable(r, (n) => n.findAll((c) => c.props.children === label).length > 0);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) => pressable(r, (n) => n.props.accessibilityLabel === label);

const navigate = jest.fn();

async function renderStart(params?: { tab?: 'list' | 'map' }) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <WaterCrisisScreen navigation={{ navigate } as any} route={{ key: 'k', name: 'Water Crisis', params } as any} />,
    );
  });
  return r;
}

async function renderSite(id: string) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<WaterSiteScreen navigation={{ navigate } as any} route={{ key: 'k', name: 'Water Site', params: { id } } as any} />);
  });
  return r;
}

/** Trycker på knappen i den senaste Alert-dialogen. */
const alertButton = (spy: jest.SpyInstance, text: string) => {
  const buttons = spy.mock.calls[spy.mock.calls.length - 1][2] as { text: string; onPress?: () => void }[];
  return buttons.find((b) => b.text === text)!;
};

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
});

describe('inkoppling', () => {
  test('alltid gratis, skarp stil, lokal lagring och på startsidan', () => {
    expect(MODULE_TIER['Water Crisis']).toBe('free');
    expect(ALWAYS_FREE).toEqual(expect.arrayContaining(['Water Crisis', 'Water Site']));
    expect(SHARP_SCREENS['Water Crisis']).toBe('accent');
    expect(LOCAL_PREFIXES).toContain('waterCrisis:');
    const group = TOOL_GROUPS.find((g) => g.title === 'Hem och beredskap')!;
    expect(group.tools.map((t) => t.route)).toContain('Water Crisis');
  });

  test('markörerna har vit bokstav med minst 4,5:1', () => {
    for (const k of ['tappstalle', 'vattenkiosk', 'nodvattenstation', 'trygghetspunkt'] as const) {
      expect(contrast(waterMarker.onMarker, waterMarker[k])).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('startsidan', () => {
  test('visar rådet, länkarna och alla platser i bokstavsordning utan position', async () => {
    const r = await renderStart();
    const t = texts(r);
    expect(t).toContain(WATER_ADVICE);
    expect(t).toContain('Krisinformation.se');
    expect(t).toContain('Ring 113 13 för information om allvarliga händelser');
    const rows = r.root.findAll((n) => typeof n.props.onPress === 'function' && /Dricksvatten: /.test(n.props.accessibilityLabel ?? ''));
    expect(rows).toHaveLength(WATER_SITES.length);
    const names = rows.map((n) => (n.props.accessibilityLabel as string).split(',')[0]);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'sv')));
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('listraden visar ort, typ, dricksvatten och kostnad – okänt när det saknas', async () => {
    const r = await renderStart();
    const t = texts(r);
    expect(t).toContain('Dricksvatten: okänt · Ej angivet');
    expect(t).toContain('Dricksvatten: nej · Avtal och tagg krävs');
    expect(t).toContain('Vattenkiosk');
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('vald kommun filtrerar listan och sparas lokalt', async () => {
    const r = await renderStart();
    await ReactTestRenderer.act(() => byLabel(r, 'Välj kommun').props.onPress());
    await ReactTestRenderer.act(() => {
      r.root.findByProps({ accessibilityLabel: 'Sök kommun' }).props.onChangeText('munk');
    });
    await ReactTestRenderer.act(async () => byLabel(r, 'Munkfors, 24 platser').props.onPress());
    const rows = r.root.findAll((n) => typeof n.props.onPress === 'function' && /Dricksvatten: /.test(n.props.accessibilityLabel ?? ''));
    expect(rows).toHaveLength(24);
    expect(JSON.parse((await AsyncStorage.getItem(waterKey(null))) as string)).toEqual({ kommun: 'Munkfors' });
    // Kommunens webbplats visas när den är känd.
    expect(texts(r)).toContain('Munkfors kommuns webbplats');
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('kommunvalet läses in nästa gång', async () => {
    await AsyncStorage.setItem(waterKey(null), JSON.stringify({ kommun: 'Karlshamn' }));
    const r = await renderStart();
    expect(r.root.findAll((n) => n.props.accessibilityLabel === 'Vald kommun: Karlshamn. Tryck för att byta').length).toBeGreaterThan(0);
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('kommun utan platser ger besked och kan visa alla', async () => {
    await AsyncStorage.setItem(waterKey(null), JSON.stringify({ kommun: 'Kiruna' }));
    const r = await renderStart();
    expect(texts(r)).toContain('Vi har inga vattenplatser för Kiruna än. Följ kommunens besked och krisinformation.se.');
    // Kiruna har ingen kontrollerad webbadress – ingen länk visas.
    expect(texts(r).some((s) => s.includes('kommuns webbplats'))).toBe(false);
    await ReactTestRenderer.act(() => byText(r, 'Visa platser i alla kommuner ›').props.onPress());
    expect(texts(r)).toContain('Tappställe Gimo');
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('positionen efterfrågas först efter en förklaring och sparas aldrig', async () => {
    const alert = jest.spyOn(Alert, 'alert');
    const r = await renderStart();
    expect(Geolocation.getCurrentPosition).not.toHaveBeenCalled();
    await ReactTestRenderer.act(() => byLabel(r, 'Använd min position för att sortera platserna efter avstånd').props.onPress());
    expect(alert.mock.calls[0][0]).toBe('Använda din position?');
    expect(alert.mock.calls[0][1]).toContain('sparas inte');
    expect(Geolocation.getCurrentPosition).not.toHaveBeenCalled();
    await ReactTestRenderer.act(async () => alertButton(alert, 'Fortsätt').onPress!());
    expect(Geolocation.getCurrentPosition).toHaveBeenCalled();
    expect(texts(r)).toContain('Platserna är sorterade efter avstånd. Positionen sparas inte.');
    // Inget i lokal lagring innehåller koordinater.
    const keys = await AsyncStorage.getAllKeys();
    const values = await Promise.all(keys.map((k) => AsyncStorage.getItem(k)));
    expect(values.join(' ')).not.toMatch(/59\.33|18\.06/);
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('113 13 frågar innan samtalet', async () => {
    const alert = jest.spyOn(Alert, 'alert');
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const r = await renderStart();
    await ReactTestRenderer.act(() => byText(r, 'Ring 113 13 för information om allvarliga händelser').props.onPress());
    expect(open).not.toHaveBeenCalled();
    await ReactTestRenderer.act(() => alertButton(alert, 'Ring').onPress!());
    expect(open).toHaveBeenCalledWith('tel:11313');
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('kartfliken utan koordinater visar besked i stället för karta', async () => {
    const r = await renderStart({ tab: 'map' });
    expect(texts(r)).toContain('Platserna har inga koordinater än och kan inte visas på kartan. Alla finns i listan.');
    expect(r.root.findAll((n) => n.props.testID === 'water-map')).toHaveLength(0);
    await ReactTestRenderer.act(() => r.unmount());
  });
});

describe('karta', () => {
  // Två platser får koordinater i testet – resten saknar dem.
  const placed = WATER_SITES.slice(0, 2);
  beforeEach(() => {
    placed.forEach((s, i) => {
      s.lat = 60.3 + i * 0.01;
      s.lng = 17.5;
    });
  });
  afterEach(() => {
    placed.forEach((s) => {
      s.lat = null;
      s.lng = null;
    });
  });

  test('visar markörer för platser med koordinater, teckenförklaring och antalet utan koordinater', async () => {
    const r = await renderStart({ tab: 'map' });
    expect(r.root.findAll((n) => n.props.testID === 'water-map').length).toBeGreaterThan(0);
    const markers = r.root.findAll((n) => n.props.testID === 'Marker' && typeof n.type === 'string');
    expect(markers).toHaveLength(2);
    expect(texts(r)).toEqual(expect.arrayContaining(['Tappställe', 'Vattenkiosk', 'Nödvattenstation', 'Trygghetspunkt', 'Din position']));
    expect(texts(r)).toContain(`${WATER_SITES.length - 2} platser saknar koordinater och visas bara i listan.`);
    await ReactTestRenderer.act(() => markers[0].props.onPress());
    expect(navigate).toHaveBeenCalledWith('Water Site', { id: placed[0].id });
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('utan nät: kartan som inte laddar ger listan och ett besked', async () => {
    const r = await renderStart({ tab: 'map' });
    const map = r.root.findAll((n) => n.props.testID === 'water-map' && typeof n.props.onDidFailLoadingMap === 'function')[0];
    await ReactTestRenderer.act(() => map.props.onDidFailLoadingMap());
    expect(texts(r)).toContain(NO_MAP_OFFLINE);
    expect(r.root.findAll((n) => n.props.testID === 'water-map')).toHaveLength(0);
    expect(texts(r)).toContain('Tappställe Gimo');
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('utan nät: kartan som inte hinner ladda ger också listan', async () => {
    const r = await renderStart({ tab: 'map' });
    await ReactTestRenderer.act(() => {
      jest.advanceTimersByTime(MAP_LOAD_TIMEOUT_MS + 10);
    });
    expect(texts(r)).toContain(NO_MAP_OFFLINE);
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('en karta som har laddat byts inte mot listan', async () => {
    const r = await renderStart({ tab: 'map' });
    const map = r.root.findAll((n) => n.props.testID === 'water-map' && typeof n.props.onDidFinishLoadingMap === 'function')[0];
    await ReactTestRenderer.act(() => map.props.onDidFinishLoadingMap());
    await ReactTestRenderer.act(() => {
      jest.advanceTimersByTime(MAP_LOAD_TIMEOUT_MS + 10);
    });
    expect(texts(r)).not.toContain(NO_MAP_OFFLINE);
    await ReactTestRenderer.act(() => r.unmount());
  });
});

describe('detaljvyn', () => {
  const find = (pred: (s: WaterSite) => boolean) => WATER_SITES.find(pred)!;

  test('nödvattenstation visar den gula rutan och all info', async () => {
    const s = find((x) => x.typ === 'nodvattenstation');
    const r = await renderSite(s.id);
    const t = texts(r);
    expect(t).toContain(PLANNED_WARNING);
    expect(t).not.toContain(TECHNICAL_WATER_WARNING);
    expect(t).toEqual(expect.arrayContaining([s.namn, s.anmarkning, s.kontrollerad, s.kostnad]));
    expect(t).toContain('Källa: kommunens uppgifter');
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('vattenkiosk med tekniskt vatten visar den röda rutan', async () => {
    const s = find((x) => x.typ === 'vattenkiosk' && x.dricksvatten === false);
    const r = await renderSite(s.id);
    expect(texts(r)).toContain(TECHNICAL_WATER_WARNING);
    expect(texts(r)).not.toContain(PLANNED_WARNING);
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('vattenkiosk med okänt dricksvatten visar ingen röd ruta men "okänt"', async () => {
    const s = find((x) => x.typ === 'vattenkiosk' && x.dricksvatten === null);
    const r = await renderSite(s.id);
    expect(texts(r)).not.toContain(TECHNICAL_WATER_WARNING);
    expect(texts(r)).toContain('okänt');
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('Navigera hit öppnar kartappen med adress och ort när koordinater saknas', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const s = find((x) => x.id === 'tors-006');
    const r = await renderSite(s.id);
    await ReactTestRenderer.act(() => byText(r, '🧭 Navigera hit').props.onPress());
    const url = open.mock.calls[0][0];
    expect(url).toBe(
      Platform.OS === 'ios'
        ? 'https://maps.apple.com/?daddr=Bergebyv%C3%A4gen%2025%2C%20Torsby'
        : 'https://www.google.com/maps/dir/?api=1&destination=Bergebyv%C3%A4gen%2025%2C%20Torsby',
    );
    await ReactTestRenderer.act(() => byText(r, 'Källa: kommunens uppgifter').props.onPress());
    expect(open).toHaveBeenLastCalledWith(s.kallaUrl);
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('okänt id ger ett lugnt besked', async () => {
    const r = await renderSite('finns-inte');
    expect(texts(r)).toContain('Platsen finns inte längre i appen. Gå tillbaka och välj en annan.');
    await ReactTestRenderer.act(() => r.unmount());
  });
});
