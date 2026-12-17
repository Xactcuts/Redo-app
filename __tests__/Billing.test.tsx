/**
 * Köpknapparna, Återställ köp och Hantera prenumeration (docs/PLAN_PREMIUM_BILLING.md, steg 3).
 * @format
 */

import React from 'react';
import { Alert, Linking, Platform, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as iap from 'react-native-iap';
import { DEV_TIER_KEY, EntitlementProvider } from '../src/access/EntitlementContext';
import { MANAGE_URL, plansFrom, PREMIUM_KEY, PREMIUM_PRODUCT_ID, STARTED_KEY } from '../src/billing/premium';
import { CANCEL_WAIT_MS } from '../src/billing/store';
import { PENDING_TEXT } from '../src/billing/useRestorePurchase';
import PremiumPurchase from '../src/components/PremiumPurchase';
import { UpgradePrompt } from '../src/components/RequireTier';
import SettingsScreen from '../src/screens/SettingsScreen';

let mockOverride = false;
jest.mock('../src/access/override', () => ({ canOverrideTier: () => mockOverride }));
jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: null, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => true }),
}));

const NOW = new Date('2027-03-01T12:00:00Z').getTime();
const init = iap.initConnection as jest.Mock;
const read = iap.getAvailablePurchases as jest.Mock;
const finish = iap.finishTransaction as jest.Mock;
const products = iap.fetchProducts as jest.Mock;
const request = iap.requestPurchase as jest.Mock;
const listen = iap.purchaseErrorListener as jest.Mock;

const base = (id: string, price: string) => ({
  id,
  basePlanIdAndroid: id,
  offerTokenAndroid: `${id}-bas`,
  pricingPhasesAndroid: { pricingPhaseList: [{ formattedPrice: price, priceAmountMicros: '29000000', billingPeriod: 'P1M', billingCycleCount: 0 }] },
});
const trial = (id: string, price: string, period = 'P1W') => ({
  id: 'prova',
  basePlanIdAndroid: id,
  offerTokenAndroid: `${id}-prova`,
  pricingPhasesAndroid: {
    pricingPhaseList: [
      { formattedPrice: 'Gratis', priceAmountMicros: '0', billingPeriod: period, billingCycleCount: 1 },
      { formattedPrice: price, priceAmountMicros: '29000000', billingPeriod: 'P1M', billingCycleCount: 0 },
    ],
  },
});
const forSale = (...offers: object[]) => products.mockResolvedValue([{ id: PREMIUM_PRODUCT_ID, type: 'subs', subscriptionOffers: offers }]);
const bought = (over: object = {}) => ({ productId: PREMIUM_PRODUCT_ID, purchaseState: 'purchased', isAcknowledgedAndroid: false, ...over });

const realOS = Platform.OS;
const setOS = (os: string) => Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os });

let onError: (e: { code: string }) => void = () => {};
let alert: jest.SpyInstance;
let r: ReactTestRenderer.ReactTestRenderer;

const settle = (ms = 0) =>
  ReactTestRenderer.act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
async function show(node: React.ReactElement = <PremiumPurchase onPrivacy={jest.fn()} />) {
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<EntitlementProvider>{node}</EntitlementProvider>);
  });
  await settle();
}
const texts = () => r.root.findAllByType(Text).map((n) => String(n.props.children));
const button = (label: string) => {
  let n: ReactTestRenderer.ReactTestInstance | null = r.root.findAllByType(Text).find((t) => t.props.children === label)!;
  while (n && !(n.props.accessibilityRole === 'button' && n.props.onPress)) n = n.parent;
  return n!;
};
const press = (label: string) =>
  ReactTestRenderer.act(async () => {
    button(label).props.onPress();
    await jest.advanceTimersByTimeAsync(0);
  });

beforeEach(async () => {
  jest.useFakeTimers({ now: NOW });
  mockOverride = false;
  setOS('android');
  await AsyncStorage.clear();
  init.mockReset().mockResolvedValue(true);
  read.mockReset().mockResolvedValue([]);
  finish.mockReset().mockResolvedValue(undefined);
  products.mockReset().mockResolvedValue([]);
  request.mockReset().mockResolvedValue([]);
  listen.mockReset().mockImplementation((fn) => {
    onError = fn;
    return { remove: jest.fn() };
  });
  alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

afterEach(async () => {
  await ReactTestRenderer.act(async () => r?.unmount());
});

afterAll(() => setOS(realOS));

describe('priser och villkor', () => {
  test('månad och år visas med Google Plays priser, förnyelse och uppsägning', async () => {
    forSale(base('yearly', '249,00 kr'), base('monthly', '29,00 kr'));
    await show();
    expect(texts()).toEqual(
      expect.arrayContaining([
        'Månad – 29,00 kr',
        'År – 249,00 kr',
        '29,00 kr per månad. Förnyas automatiskt varje månad tills du säger upp i Google Play.',
        '249,00 kr per år. Förnyas automatiskt varje år tills du säger upp i Google Play.',
        'Köp för 29,00 kr per månad',
      ]),
    );
    expect(texts().join()).not.toMatch(/gratis i/i);
  });

  test('provperioden visas bara när Google Play erbjuder den, och priset efteråt står intill', async () => {
    forSale(base('monthly', '29,00 kr'), trial('monthly', '29,00 kr'), base('yearly', '249,00 kr'));
    await show();
    expect(texts()).toEqual(expect.arrayContaining(['Prova gratis i 7 dagar', 'Köp för 249,00 kr per år']));
    expect(texts().some((t) => t.startsWith('Gratis i 7 dagar, sedan 29,00 kr per månad. Förnyas automatiskt'))).toBe(true);
  });

  test('okända baspaket och erbjudanden som appen inte kan beskriva hoppas över', () => {
    const plans = plansFrom([base('weekly', '9 kr'), trial('monthly', '29 kr', 'P1M'), base('monthly', '29 kr'), trial('yearly', '249 kr', 'P7D')] as never);
    expect(plans).toEqual([
      { id: 'monthly', price: '29 kr', trialDays: null, offerToken: 'monthly-bas' },
      { id: 'yearly', price: '249 kr', trialDays: 7, offerToken: 'yearly-prova' },
    ]);
  });

  test('finns inget erbjudande visas en förklaring och ingen köpknapp', async () => {
    await show();
    expect(texts()).toContain('Premium går inte att köpa just nu');
    expect(texts().some((t) => /^(Köp för|Prova gratis)/.test(t))).toBe(false);
  });

  test('utan kontakt går det att försöka igen', async () => {
    init.mockResolvedValue(false);
    await show();
    expect(texts()).toContain('Ingen kontakt med Google Play');
    init.mockResolvedValue(true);
    forSale(base('monthly', '29,00 kr'));
    await press('Försök igen');
    expect(texts()).toContain('Köp för 29,00 kr per månad');
  });

  test('på iPhone finns inga köpknappar, och biblioteket används inte', async () => {
    setOS('ios');
    await show();
    expect(texts()).toContain('Köp kommer snart');
    expect(init).not.toHaveBeenCalled();
  });
});

describe('köp', () => {
  beforeEach(() => forSale(base('monthly', '29,00 kr'), trial('monthly', '29,00 kr'), base('yearly', '249,00 kr')));

  test('rätt erbjudande skickas, bara starttiden sparas, och köpet bekräftas', async () => {
    await show();
    let started: string | null = null;
    request.mockImplementation(async () => {
      started = await AsyncStorage.getItem(STARTED_KEY);
      read.mockResolvedValue([bought()]);
      return [bought()];
    });
    await press('Prova gratis i 7 dagar');
    expect(request).toHaveBeenCalledWith({
      type: 'subs',
      request: { google: { skus: [PREMIUM_PRODUCT_ID], subscriptionOffers: [{ sku: PREMIUM_PRODUCT_ID, offerToken: 'monthly-prova' }] } },
    });
    expect(JSON.parse(started!)).toEqual({ startedAt: NOW });
    expect(finish).toHaveBeenCalledTimes(1);
    expect(await AsyncStorage.getItem(STARTED_KEY)).toBeNull();
    expect(texts()).toContain('Du har Premium');
    expect(texts().some((t) => /^(Köp för|Prova gratis|Återställ)/.test(t))).toBe(false);
  });

  test('misslyckas bekräftelsen ges Premium ändå, och markeringen ligger kvar till nästa försök', async () => {
    await show();
    finish.mockRejectedValue(new Error('nät'));
    request.mockImplementation(async () => {
      read.mockResolvedValue([bought()]);
      return [bought()];
    });
    await press('Köp för 249,00 kr per år');
    expect(texts()).toContain('Du har Premium');
    expect(JSON.parse((await AsyncStorage.getItem(STARTED_KEY))!)).toEqual({ startedAt: NOW });
  });

  test.each([
    ['före svaret', 0],
    ['strax efter svaret', CANCEL_WAIT_MS / 2],
  ])('avbrutet köp (%s) tar bort markeringen', async (_, delay) => {
    await show();
    request.mockImplementation(async () => {
      if (delay) setTimeout(() => onError({ code: 'user-cancelled' }), delay);
      else onError({ code: 'user-cancelled' });
      return [];
    });
    await press('Köp för 249,00 kr per år');
    await settle(CANCEL_WAIT_MS);
    expect(texts()).toContain('Köpet avbröts. Du har inte betalat något.');
    expect(await AsyncStorage.getItem(STARTED_KEY)).toBeNull();
    expect(await AsyncStorage.getItem(PREMIUM_KEY)).toBeNull();
    expect(button('Köp för 249,00 kr per år').props.disabled).toBe(false);
  });

  test('ett fel under köpet behåller markeringen, så att nästa start kontrollerar igen', async () => {
    await show();
    request.mockRejectedValue(Object.assign(new Error('nät'), { code: 'network-error' }));
    await press('Köp för 249,00 kr per år');
    expect(texts().some((t) => t.startsWith('Köpet är inte bekräftat.'))).toBe(true);
    expect(await AsyncStorage.getItem(STARTED_KEY)).not.toBeNull();
  });

  test('en väntande betalning ger inte Premium och ber användaren öppna Nivåer igen', async () => {
    await show();
    request.mockImplementation(async () => {
      read.mockResolvedValue([bought({ purchaseState: 'pending' })]);
      return [bought({ purchaseState: 'pending' })];
    });
    await press('Köp för 249,00 kr per år');
    expect(texts()).toEqual(expect.arrayContaining(['Betalningen väntar', PENDING_TEXT]));
    expect(PENDING_TEXT).toContain('Öppna Nivåer igen när betalningen är klar');
    expect(finish).not.toHaveBeenCalled();
    expect(texts()).not.toContain('Köp för 249,00 kr per år');
    expect(await AsyncStorage.getItem(STARTED_KEY)).not.toBeNull();
  });

  test('har priset ändrats öppnas ingen köpruta, och det nya priset visas', async () => {
    await show();
    forSale(base('yearly', '299,00 kr'));
    await press('Köp för 249,00 kr per år');
    expect(request).not.toHaveBeenCalled();
    expect(await AsyncStorage.getItem(STARTED_KEY)).toBeNull();
    expect(texts()).toContain('Köp för 299,00 kr per år');
  });

  test('ett dubbeltryck startar bara ett köp', async () => {
    await show();
    request.mockReturnValue(new Promise(() => {}));
    const b = button('Köp för 249,00 kr per år');
    await ReactTestRenderer.act(async () => {
      b.props.onPress();
      b.props.onPress();
      await jest.advanceTimersByTimeAsync(0);
    });
    expect(request).toHaveBeenCalledTimes(1);
  });
});

describe('Återställ köp och Hantera prenumeration', () => {
  test.each([
    ['hittat', [bought()], 'Premium är återställt'],
    ['inget hittat', [], 'Inget köp hittades'],
    ['väntar', [bought({ purchaseState: 'pending' })], 'Betalningen väntar'],
  ])('UpgradePrompt kontaktar Google Play först vid tryck: %s', async (_, purchases, title) => {
    read.mockResolvedValue(purchases);
    await show(<UpgradePrompt tier="premium" />);
    expect(init).not.toHaveBeenCalled();
    await press('Återställ köp');
    expect(alert).toHaveBeenCalledWith(title, expect.any(String));
    expect(request).not.toHaveBeenCalled();
  });

  test('utan kontakt säger Återställ köp det', async () => {
    init.mockRejectedValue(new Error('nej'));
    await show(<UpgradePrompt tier="premium" />);
    await press('Återställ köp');
    expect(alert).toHaveBeenCalledWith('Ingen kontakt med Google Play', expect.any(String));
  });

  test('Hantera prenumeration öppnar prenumerationen i Google Play', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    read.mockResolvedValue([bought()]);
    await show();
    await press('Hantera prenumeration');
    expect(open).toHaveBeenCalledWith(MANAGE_URL);
    expect(MANAGE_URL).toContain('package=app.getredo');
  });

  test('Hantera prenumeration visas i Nivåer bara när nivån kommer från ett köp', async () => {
    forSale(base('monthly', '29,00 kr'));
    await show();
    expect(texts()).toContain('Återställ köp');
    expect(texts()).not.toContain('Hantera prenumeration');

    // Vald testnivå i utvecklarbygget är inget köp.
    mockOverride = true;
    await AsyncStorage.setItem(DEV_TIER_KEY, 'premium');
    await ReactTestRenderer.act(async () => r.unmount());
    await show();
    expect(texts()).not.toContain('Hantera prenumeration');
  });

  test('Hantera prenumeration visas i Inställningar bara när nivån kommer från ett köp', async () => {
    const settings = <SettingsScreen navigation={{ navigate: jest.fn() } as any} route={{ key: 's', name: 'Settings' } as any} />;
    await show(settings);
    expect(texts()).toContain('Din nivå: Gratis');
    expect(texts()).not.toContain('Hantera prenumeration');

    await AsyncStorage.setItem(PREMIUM_KEY, JSON.stringify({ productId: PREMIUM_PRODUCT_ID, checkedAt: NOW }));
    await ReactTestRenderer.act(async () => r.unmount());
    await show(settings);
    expect(texts()).toContain('Din nivå: Premium');
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await press('Hantera prenumeration');
    expect(open).toHaveBeenCalledWith(MANAGE_URL);
    // Inställningar kontaktar aldrig Google Play.
    expect(init).not.toHaveBeenCalled();
  });
});
