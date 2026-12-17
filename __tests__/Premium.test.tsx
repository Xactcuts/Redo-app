/**
 * Premium från köp i Google Play (docs/PLAN_PREMIUM_BILLING.md, steg 2).
 * @format
 */

import React from 'react';
import { AppState, Platform, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as iap from 'react-native-iap';
import { DEV_TIER_KEY, EntitlementProvider, useEntitlement } from '../src/access/EntitlementContext';
import { ALWAYS_FREE } from '../src/access/tiers';
import { checkPremium, hasStarted, isCheckDue, isRecordValid, loadRecord, PREMIUM_KEY, PREMIUM_PRODUCT_ID, STARTED_KEY, statusFor } from '../src/billing/premium';
import { STORE_TIMEOUT_MS, withStore, type StorePurchase } from '../src/billing/store';
import { clearLocalData, LOCAL_PREFIXES } from '../src/data/userData';

// Som ett publicerat bygge: testnivåer är avstängda om inte testet slår på dem.
let mockOverride = false;
jest.mock('../src/access/override', () => ({ canOverrideTier: () => mockOverride }));

const NOW = new Date('2027-03-01T12:00:00Z').getTime();
const DAY = 24 * 60 * 60 * 1000;

const init = iap.initConnection as jest.Mock;
const end = iap.endConnection as jest.Mock;
const read = iap.getAvailablePurchases as jest.Mock;
const finish = iap.finishTransaction as jest.Mock;

const bought = (over: object = {}) => ({
  productId: PREMIUM_PRODUCT_ID,
  purchaseState: 'purchased',
  purchaseToken: 'hemlig-token',
  isAcknowledgedAndroid: true,
  isSuspendedAndroid: false,
  ...over,
});

const realOS = Platform.OS;
const setOS = (os: string) => Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os });

const save = (daysAgo: number) =>
  AsyncStorage.setItem(PREMIUM_KEY, JSON.stringify({ productId: PREMIUM_PRODUCT_ID, checkedAt: NOW - daysAgo * DAY }));

let onAppState: (s: string) => void = () => {};
let entitlement: ReturnType<typeof useEntitlement>;

function Probe() {
  entitlement = useEntitlement();
  return <Text>{`nivå:${entitlement.tier}`}</Text>;
}

const settle = () =>
  ReactTestRenderer.act(async () => {
    await jest.advanceTimersByTimeAsync(0);
  });

async function start() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(
      <EntitlementProvider>
        <Probe />
      </EntitlementProvider>,
    );
  });
  await settle();
  return r;
}

const stop = (r: ReactTestRenderer.ReactTestRenderer) => ReactTestRenderer.act(async () => r.unmount());

async function refresh() {
  let status!: string;
  await ReactTestRenderer.act(async () => {
    status = await entitlement.refreshPremium();
  });
  await settle();
  return status;
}

beforeEach(async () => {
  jest.useFakeTimers({ now: NOW });
  mockOverride = false;
  setOS('android');
  await AsyncStorage.clear();
  init.mockReset().mockResolvedValue(true);
  end.mockReset().mockResolvedValue(true);
  read.mockReset().mockResolvedValue([]);
  finish.mockReset().mockResolvedValue(undefined);
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((_: string, fn: (s: string) => void) => {
    onAppState = fn;
    return { remove: jest.fn() };
  }) as never);
});

afterAll(() => setOS(realOS));

describe('reglerna', () => {
  const p = (over: Partial<StorePurchase> = {}): StorePurchase => ({
    productId: PREMIUM_PRODUCT_ID,
    state: 'purchased',
    acknowledged: true,
    suspended: false,
    raw: {} as StorePurchase['raw'],
    ...over,
  });

  test('bara ett betalt, aktivt köp av redo_premium ger Premium', () => {
    expect(statusFor([p()])).toBe('active');
    expect(statusFor([p({ state: 'pending' })])).toBe('pending');
    expect(statusFor([p({ state: 'unknown' })])).toBe('none');
    expect(statusFor([p({ suspended: true })])).toBe('none');
    expect(statusFor([p({ productId: 'något_annat' })])).toBe('none');
    expect(statusFor([])).toBe('none');
    expect(statusFor([p({ state: 'pending' }), p()])).toBe('active');
  });

  test('sparat Premium gäller i 30 dagar utan kontakt, och inte om klockan är omställd', () => {
    const at = (checkedAt: number) => isRecordValid({ productId: PREMIUM_PRODUCT_ID, checkedAt }, NOW);
    expect(at(NOW)).toBe(true);
    expect(at(NOW - 29 * DAY)).toBe(true);
    expect(at(NOW - 30 * DAY)).toBe(true);
    expect(at(NOW - 31 * DAY)).toBe(false);
    expect(at(NOW + DAY / 2)).toBe(true);
    expect(at(NOW + 2 * DAY)).toBe(false);
    expect(isRecordValid(null, NOW)).toBe(false);
  });

  test('trasig eller främmande sparad data räknas inte', async () => {
    for (const v of ['{trasig', 'null', '5', '{"productId":"annat","checkedAt":1}', '{"productId":"redo_premium"}']) {
      await AsyncStorage.setItem(PREMIUM_KEY, v);
      expect(await loadRecord()).toBeNull();
    }
  });
});

describe('när appen ansluter till Google Play (beslut 2026-12-17)', () => {
  test('gratisanvändare ansluter aldrig vid start eller när appen kommer tillbaka', async () => {
    const r = await start();
    onAppState('active');
    await settle();
    expect(entitlement.tier).toBe('free');
    expect(init).not.toHaveBeenCalled();
    await stop(r);
  });

  test('den som har sparat Premium kontrolleras vid start och återkomst, högst en gång per dygn', async () => {
    await save(3);
    read.mockResolvedValue([bought()]);
    const r = await start();
    expect([entitlement.tier, entitlement.source]).toEqual(['premium', 'play']);
    expect(init).toHaveBeenCalledTimes(1);
    expect((await loadRecord())?.checkedAt).toBe(NOW);
    onAppState('background');
    await settle();
    expect(init).toHaveBeenCalledTimes(1);
    jest.setSystemTime(NOW + DAY - 1000);
    onAppState('active');
    await settle();
    expect(init).toHaveBeenCalledTimes(1);
    expect(entitlement.tier).toBe('premium');
    jest.setSystemTime(NOW + DAY);
    onAppState('active');
    await settle();
    expect(init).toHaveBeenCalledTimes(2);
    // Nivåer och Återställ köp kontrollerar alltid.
    expect(await refresh()).toBe('active');
    expect(init).toHaveBeenCalledTimes(3);
    await stop(r);
  });

  test('en misslyckad kontroll räknas inte, och en tid framåt kontrolleras direkt', () => {
    const due = (checkedAt: number) => isCheckDue({ productId: PREMIUM_PRODUCT_ID, checkedAt }, NOW);
    expect(due(NOW)).toBe(false);
    expect(due(NOW - DAY + 1)).toBe(false);
    expect(due(NOW - DAY)).toBe(true);
    expect(due(NOW + 1000)).toBe(true);
  });

  test('ett påbörjat köp kontrolleras varje gång i högst 3 dagar, sedan tas markeringen bort', async () => {
    await AsyncStorage.setItem(STARTED_KEY, JSON.stringify({ startedAt: NOW }));
    const r = await start();
    expect(init).toHaveBeenCalledTimes(1);
    // Ett tomt svar räcker inte för att sluta: köpet kan vara på väg.
    jest.setSystemTime(NOW + 3 * DAY);
    onAppState('active');
    await settle();
    expect(init).toHaveBeenCalledTimes(2);
    jest.setSystemTime(NOW + 3 * DAY + 1);
    onAppState('active');
    await settle();
    expect(init).toHaveBeenCalledTimes(2);
    expect(await AsyncStorage.getItem(STARTED_KEY)).toBeNull();
    await stop(r);
  });

  test('ett köp som blev klart medan appen var stängd bekräftas vid nästa start', async () => {
    await AsyncStorage.setItem(STARTED_KEY, JSON.stringify({ startedAt: NOW - DAY }));
    read.mockResolvedValue([bought({ isAcknowledgedAndroid: false })]);
    const r = await start();
    expect(entitlement.tier).toBe('premium');
    expect(finish).toHaveBeenCalledTimes(1);
    expect(await AsyncStorage.getItem(STARTED_KEY)).toBeNull();
    await stop(r);
  });

  test('en trasig markering tas bort och ansluter inte', async () => {
    for (const v of ['{trasig', 'null', '{"startedAt":"igår"}']) {
      await AsyncStorage.setItem(STARTED_KEY, v);
      expect(await hasStarted(NOW)).toBe(false);
      expect(await AsyncStorage.getItem(STARTED_KEY)).toBeNull();
    }
  });

  test('anslutningen stängs efter kontrollen, men inte medan någon annan använder den', async () => {
    let done!: () => void;
    const screen = withStore(
      () =>
        new Promise<void>((resolve) => {
          done = resolve;
        }),
    );
    await checkPremium();
    await jest.advanceTimersByTimeAsync(0);
    expect(end).not.toHaveBeenCalled();
    done();
    await screen;
    await jest.advanceTimersByTimeAsync(0);
    expect(end).toHaveBeenCalledTimes(1);
  });

  test('samtidiga kontroller blir en enda', async () => {
    const r = await start();
    await ReactTestRenderer.act(async () => {
      await Promise.all([entitlement.refreshPremium(), entitlement.refreshPremium()]);
    });
    expect(read).toHaveBeenCalledTimes(1);
    await stop(r);
  });

  test('på iPhone finns inga köp, och biblioteket används inte', async () => {
    setOS('ios');
    const r = await start();
    expect(await refresh()).toBe('unavailable');
    expect(init).not.toHaveBeenCalled();
    await stop(r);
  });
});

describe('svaren från Google Play', () => {
  test('ett köp ger Premium och sparas utan köptoken', async () => {
    read.mockResolvedValue([bought()]);
    const r = await start();
    expect(await refresh()).toBe('active');
    expect(entitlement.tier).toBe('premium');
    expect(JSON.parse((await AsyncStorage.getItem(PREMIUM_KEY))!)).toEqual({ productId: PREMIUM_PRODUCT_ID, checkedAt: NOW });
    await stop(r);
  });

  test('en väntande betalning ger inte Premium och bekräftas inte', async () => {
    read.mockResolvedValue([bought({ purchaseState: 'pending', isAcknowledgedAndroid: false })]);
    const r = await start();
    expect(await refresh()).toBe('pending');
    expect(entitlement.tier).toBe('free');
    expect(finish).not.toHaveBeenCalled();
    await stop(r);
  });

  test('en pausad eller spärrad prenumeration ger inte Premium', async () => {
    read.mockResolvedValue([bought({ isSuspendedAndroid: true })]);
    const r = await start();
    expect(await refresh()).toBe('none');
    expect(entitlement.tier).toBe('free');
    await stop(r);
  });

  test('utgången prenumeration: ett lyckat tomt svar ger Gratis direkt, och sparade planer finns kvar', async () => {
    await save(1);
    await AsyncStorage.setItem('familyPlan:guest', '{"a":1}');
    const r = await start();
    expect(entitlement.tier).toBe('free');
    expect(await loadRecord()).toBeNull();
    expect(await AsyncStorage.getItem('familyPlan:guest')).toBe('{"a":1}');
    await stop(r);
  });

  test.each([
    ['anslutningen nekas', () => init.mockResolvedValue(false)],
    ['anslutningen kastar', () => init.mockRejectedValue(new Error('nej'))],
    ['läsningen kastar', () => read.mockRejectedValue(new Error('nej'))],
  ])('utan kontakt (%s) gäller Premium dag 29 men inte dag 31', async (_, fail) => {
    fail();
    await save(29);
    let r = await start();
    expect(entitlement.tier).toBe('premium');
    await stop(r);

    await save(31);
    r = await start();
    expect(entitlement.tier).toBe('free');
    // Det sparade ligger kvar, så nästa lyckade kontroll ger tillbaka Premium.
    expect(await loadRecord()).not.toBeNull();
    init.mockReset().mockResolvedValue(true);
    read.mockReset().mockResolvedValue([bought()]);
    onAppState('active');
    await settle();
    expect(entitlement.tier).toBe('premium');
    await stop(r);
  });

  test('Google Play som aldrig svarar låser inget: Premium behålls och kontrollen avbryts', async () => {
    await save(5);
    read.mockReturnValue(new Promise(() => {}));
    const r = await start();
    expect(entitlement.tier).toBe('premium');
    for (const route of ALWAYS_FREE) expect(entitlement.hasAccess(route)).toBe(true);
    await ReactTestRenderer.act(async () => {
      await jest.advanceTimersByTimeAsync(STORE_TIMEOUT_MS);
    });
    expect(entitlement.tier).toBe('premium');
    // Efter avbrottet går det att försöka igen.
    read.mockResolvedValue([bought()]);
    expect(await refresh()).toBe('active');
    await stop(r);
  });

  test('gratisanvändare har alla krisskärmar öppna även när Google Play kraschar', async () => {
    init.mockImplementation(() => {
      throw new Error('Nitro saknas');
    });
    const r = await start();
    expect(await refresh()).toBe('error');
    expect(entitlement.tier).toBe('free');
    for (const route of ALWAYS_FREE) expect(entitlement.hasAccess(route)).toBe(true);
    await stop(r);
  });
});

describe('bekräftelse av köp', () => {
  test('ett obekräftat köp bekräftas som prenumeration, ett bekräftat rörs inte', async () => {
    const purchase = bought({ isAcknowledgedAndroid: false });
    read.mockResolvedValue([purchase]);
    expect(await checkPremium()).toBe('active');
    expect(finish).toHaveBeenCalledWith({ purchase, isConsumable: false });

    finish.mockClear();
    read.mockResolvedValue([bought()]);
    await checkPremium();
    expect(finish).not.toHaveBeenCalled();
  });

  test('misslyckas bekräftelsen behålls Premium, och nästa start försöker igen', async () => {
    read.mockResolvedValue([bought({ isAcknowledgedAndroid: false })]);
    finish.mockRejectedValueOnce(new Error('nät'));
    expect(await checkPremium()).toBe('active');
    const r = await start();
    expect(entitlement.tier).toBe('premium');
    expect(finish).toHaveBeenCalledTimes(2);
    await stop(r);
  });

  test('andra produkter bekräftas aldrig', async () => {
    read.mockResolvedValue([bought({ productId: 'annat', isAcknowledgedAndroid: false })]);
    expect(await checkPremium()).toBe('none');
    expect(finish).not.toHaveBeenCalled();
  });
});

describe('testnivån och lokal data', () => {
  test('ALLOW_TIER_OVERRIDE är false – annars kan alla låsa upp Premium', () => {
    expect(jest.requireActual('../src/access/testBuild').ALLOW_TIER_OVERRIDE).toBe(false);
  });

  test('i ett publicerat bygge räknas en sparad testnivå inte', async () => {
    await AsyncStorage.setItem(DEV_TIER_KEY, 'premium');
    const r = await start();
    expect(entitlement.tier).toBe('free');
    await stop(r);
  });

  test('i utvecklarbygget går vald testnivå före köpet, och utan val gäller köpet', async () => {
    mockOverride = true;
    await save(1);
    await AsyncStorage.setItem(DEV_TIER_KEY, 'enterprise');
    read.mockResolvedValue([bought()]);
    const r = await start();
    expect([entitlement.tier, entitlement.source]).toEqual(['enterprise', 'dev']);
    await ReactTestRenderer.act(async () => entitlement.setDevTier(null));
    expect([entitlement.tier, entitlement.source]).toEqual(['premium', 'play']);
    await stop(r);
  });

  test('"Rensa data" tar bort det sparade, och köpet kommer tillbaka först vid Återställ köp', async () => {
    expect(LOCAL_PREFIXES).toContain('premium:');
    await save(1);
    read.mockResolvedValue([bought()]);
    await clearLocalData();
    const r = await start();
    expect(entitlement.tier).toBe('free');
    expect(init).not.toHaveBeenCalled();
    expect(await refresh()).toBe('active');
    expect(entitlement.tier).toBe('premium');
    await stop(r);
  });
});
