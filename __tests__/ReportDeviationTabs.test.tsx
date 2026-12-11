/**
 * @format
 */

import React from 'react';
import { Alert, Linking } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReportDeviationScreen from '../src/screens/ReportDeviationScreen';
import { COAST_GUARD_EMAIL, COAST_GUARD_LC, coastGuardMailto } from '../src/data/seaReport';
import * as seaReport from '../src/data/seaReport';
import * as recruitment from '../src/data/recruitment';
import { SAPO_BROCHURE_URL, SAPO_PHONE, SAPO_TIP_URL } from '../src/data/recruitment';
import { POLICE_NON_URGENT_HINT, POLICE_TIP_URL } from '../src/data/droneReport';
import { ALWAYS_FREE } from '../src/access/tiers';

jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

jest.useFakeTimers();

type R = ReactTestRenderer.ReactTestRenderer;
const texts = (r: R) => r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const all = (r: R) => texts(r).join('\n');
const byText = (r: R, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];
const press = (node: ReactTestRenderer.ReactTestInstance) => ReactTestRenderer.act(async () => node.props.onPress());

async function render(tab?: 'drone' | 'sea' | 'recruit') {
  let r!: R;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <ReportDeviationScreen
        navigation={{ navigate: jest.fn() } as any}
        route={{ key: 'k', name: 'Report Deviation', params: tab ? { tab } : undefined } as any}
      />,
    );
  });
  return r;
}

/** Svarar "Ring" i frågan som callHelpline visar. */
const confirmCall = () => {
  const buttons = (Alert.alert as jest.Mock).mock.calls.at(-1)[2] as { text: string; onPress?: () => void }[];
  buttons.find((b) => b.text === 'Ring')!.onPress!();
};

let openURL: jest.SpyInstance;
let setItem: jest.SpyInstance;

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  setItem = jest.spyOn(AsyncStorage, 'setItem');
});

test('skärmen har flikarna Drönare, Till sjöss och Värvning och är gratis', async () => {
  expect(ALWAYS_FREE).toContain('Report Deviation');
  const r = await render();
  const tabs = r.root.findAll((n) => n.props.accessibilityRole === 'tab' && typeof n.props.onPress === 'function');
  expect(tabs.map((t) => t.findAll((c) => typeof c.props.children === 'string')[0].props.children)).toEqual(['Drönare', 'Till sjöss', 'Värvning']);
  expect(all(r)).toContain('Vilken typ?');

  await press(byText(r, 'Till sjöss'));
  expect(all(r)).toContain('Till sjöss – Kustbevakningen');
  await press(byText(r, 'Värvning'));
  expect(all(r)).toContain('Om någon försöker värva dig');
  await ReactTestRenderer.act(() => r.unmount());
});

test('Till sjöss: ledningscentralen och e-postadressen stämmer, och växeln och Marinen finns inte', async () => {
  expect(COAST_GUARD_LC).toBe('0776-70 60 00');
  expect(COAST_GUARD_EMAIL).toBe('lc@kustbevakningen.se');
  expect(coastGuardMailto().startsWith('mailto:lc@kustbevakningen.se')).toBe(true);
  const values = JSON.stringify(seaReport);
  expect(values).not.toContain('70 70 00');
  expect(values).not.toContain('mil.se');
  expect(values.toLowerCase()).not.toContain('vakthavande');

  const r = await render('sea');
  const text = all(r);
  expect(text).toContain('Ring Kustbevakningen 0776-70 60 00');
  expect(text).toContain('Ledningscentralen – dygnet runt');
  expect(text).toContain('Mejla lc@kustbevakningen.se');
  expect(text).toContain('Akut fara? Ring 112.');
  expect(text).not.toContain('70 70 00');
  await ReactTestRenderer.act(() => r.unmount());
});

test('Till sjöss: Ring frågar först, och Mejla öppnar bara mejlappen', async () => {
  const r = await render('sea');
  await press(byText(r, 'Ring Kustbevakningen 0776-70 60 00'));
  expect(Alert.alert).toHaveBeenCalledTimes(1);
  expect(openURL).not.toHaveBeenCalled();
  confirmCall();
  expect(openURL).toHaveBeenLastCalledWith('tel:0776706000');

  await press(byText(r, 'Akut fara? Ring 112'));
  expect(Alert.alert).toHaveBeenCalledTimes(2);
  confirmCall();
  expect(openURL).toHaveBeenLastCalledWith('tel:112');

  await press(byText(r, 'Mejla lc@kustbevakningen.se'));
  expect(openURL).toHaveBeenLastCalledWith(coastGuardMailto());
  await ReactTestRenderer.act(() => r.unmount());
});

test('Värvning: numret och adresserna stämmer, och texterna finns', async () => {
  expect(SAPO_PHONE).toBe('010-568 70 00');
  expect(SAPO_TIP_URL).toBe('https://tips.sakerhetspolisen.se/tips/form');
  expect(SAPO_BROCHURE_URL).toBe(
    'https://sakerhetspolisen.se/download/18.650ed51617f9c29b5528b4/1652095549754/Personlig%20sa%CC%88kerhet.pdf',
  );
  const r = await render('recruit');
  const text = all(r);
  for (const s of ['Så brukar det gå till', 'Varningssignaler', 'Vad du gör', 'Även anhöriga kan bli måltavlor.', 'Ring Säkerhetspolisen 010-568 70 00', 'Dygnet runt', 'Öppna Säpos tipsformulär', 'Krypterat formulär', 'Läs mer hos Säkerhetspolisen ↗']) {
    expect(text).toContain(s);
  }
  expect(text).toContain('LinkedIn');
  expect(text).toContain('Anteckna på papper');
  await ReactTestRenderer.act(() => r.unmount());
});

test('Värvning: Ring frågar först och länkarna öppnas bara vid tryck', async () => {
  const r = await render('recruit');
  expect(openURL).not.toHaveBeenCalled();

  await press(byText(r, 'Ring Säkerhetspolisen 010-568 70 00'));
  expect(Alert.alert).toHaveBeenCalledTimes(1);
  expect(openURL).not.toHaveBeenCalled();
  confirmCall();
  expect(openURL).toHaveBeenLastCalledWith('tel:0105687000');

  await press(byText(r, 'Ring 112 vid pågående brott eller omedelbart hot.'));
  expect(Alert.alert).toHaveBeenCalledTimes(2);

  await press(byText(r, 'Öppna Säpos tipsformulär'));
  expect(openURL).toHaveBeenLastCalledWith(SAPO_TIP_URL);
  await press(byText(r, 'Läs mer hos Säkerhetspolisen ↗'));
  expect(openURL).toHaveBeenLastCalledWith(SAPO_BROCHURE_URL);
  await ReactTestRenderer.act(() => r.unmount());
});

test('Till sjöss och Värvning sparar ingenting och har inga fält för anteckningar', async () => {
  for (const tab of ['sea', 'recruit'] as const) {
    const r = await render(tab);
    expect(r.root.findAll((n) => typeof n.props.onChangeText === 'function')).toHaveLength(0);
    for (const b of r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function')) {
      await press(b);
    }
    await ReactTestRenderer.act(() => r.unmount());
  }
  expect(setItem).not.toHaveBeenCalled();
  expect(await AsyncStorage.getAllKeys()).toHaveLength(0);
  expect(Object.keys(recruitment).some((k) => /save|store|load/i.test(k))).toBe(false);
});

test('drönarfliken: Polisens nya tipsadress och talsvarsraden vid 114 14', async () => {
  expect(POLICE_TIP_URL).toBe('https://polisen.se/om-polisen/kontakt/tipsa-polisen/tipsa-polisen-via-webben/');
  expect(POLICE_NON_URGENT_HINT).toBe("Säg 'tips' i talsvaret");
});
