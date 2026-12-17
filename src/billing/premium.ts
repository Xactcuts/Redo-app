// REDO – reglerna för när ett köp ger Premium (docs/PLAN_PREMIUM_BILLING.md). Ingen React här.
//
// Google Play på telefonen är källan. Bara produkten och tiden för senaste lyckade kontroll sparas, så att
// Premium fungerar utan nät i högst OFFLINE_DAYS dagar. För ett påbörjat köp sparas bara när det påbörjades.
// Inget kvitto och ingen köptoken sparas.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SubscriptionOffer } from 'react-native-iap';
import { acknowledge, billingSupported, openPurchase, readOffers, readPurchases, withStore, type StorePurchase } from './store';

/** Prenumerationen i Google Play. Baspaketen är monthly och yearly, och båda ger Premium. */
export const PREMIUM_PRODUCT_ID = 'redo_premium';

/** Så länge gäller Premium efter senaste lyckade kontroll (beslut 2026-12-17). */
export const OFFLINE_DAYS = 30;

/** Prefixet 'premium:' finns i LOCAL_PREFIXES, så att det rensas med övrig lokal data. */
export const PREMIUM_KEY = 'premium:device';

/** Ett köp är påbörjat men inte bekräftat. Innehåller bara { startedAt }, inga köpuppgifter. */
export const STARTED_KEY = 'premium:started';

/** Google återbetalar ett köp som inte bekräftats inom 3 dagar, så längre ligger markeringen aldrig kvar. */
export const STARTED_DAYS = 3;

/** Där användaren säger upp, byter baspaket eller ordnar en misslyckad betalning. */
export const MANAGE_URL = `https://play.google.com/store/account/subscriptions?sku=${PREMIUM_PRODUCT_ID}&package=app.getredo`;

// KONTROLLERA: jurist. Köpvillkoren behöver en webbsida. Länken visas när adressen finns.
export const TERMS_URL: string | null = null;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Finns bara när senaste lyckade kontroll visade ett aktivt köp. */
export type PremiumRecord = { productId: string; checkedAt: number };

/**
 * active: köpet ger Premium. pending: betalningen är inte klar. none: inget köp finns.
 * error: ingen kontakt med Google Play. unavailable: köp finns inte på den här telefonen.
 */
export type PremiumStatus = 'active' | 'pending' | 'none' | 'error' | 'unavailable';

const isOurs = (p: StorePurchase) => p.productId === PREMIUM_PRODUCT_ID && !p.suspended;

export function statusFor(purchases: StorePurchase[]): 'active' | 'pending' | 'none' {
  const ours = purchases.filter(isOurs);
  if (ours.some((p) => p.state === 'purchased')) return 'active';
  return ours.some((p) => p.state === 'pending') ? 'pending' : 'none';
}

/** Gäller det sparade köpet? En tid mer än ett dygn framåt betyder att klockan ställts om – kontrollera på nytt. */
export function isRecordValid(record: PremiumRecord | null, now: number) {
  if (!record) return false;
  const age = now - record.checkedAt;
  return age >= -DAY_MS && age <= OFFLINE_DAYS * DAY_MS;
}

/** Vid start och återkomst räcker en lyckad kontroll per dygn. En tid framåt i tiden kontrolleras direkt. */
export function isCheckDue(record: PremiumRecord, now: number) {
  const age = now - record.checkedAt;
  return age < 0 || age >= DAY_MS;
}

export async function loadRecord(): Promise<PremiumRecord | null> {
  try {
    const v = JSON.parse((await AsyncStorage.getItem(PREMIUM_KEY)) ?? 'null');
    if (v?.productId !== PREMIUM_PRODUCT_ID || !Number.isFinite(v.checkedAt)) return null;
    return { productId: v.productId, checkedAt: v.checkedAt };
  } catch {
    return null;
  }
}

/** Sparar ett aktivt köp, eller tar bort det sparade. Fel här får aldrig ändra svaret från Google Play. */
async function saveRecord(active: boolean) {
  try {
    if (active) {
      const record: PremiumRecord = { productId: PREMIUM_PRODUCT_ID, checkedAt: Date.now() };
      await AsyncStorage.setItem(PREMIUM_KEY, JSON.stringify(record));
    } else {
      await AsyncStorage.removeItem(PREMIUM_KEY);
    }
  } catch {}
}

const saveStarted = () => AsyncStorage.setItem(STARTED_KEY, JSON.stringify({ startedAt: Date.now() })).catch(() => {});

export const clearStarted = () => AsyncStorage.removeItem(STARTED_KEY).catch(() => {});

/** Finns ett påbörjat köp som inte är klart? En för gammal eller trasig markering tas bort. */
export async function hasStarted(now: number): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(STARTED_KEY);
    if (raw === null) return false;
    let at: unknown;
    try {
      at = JSON.parse(raw)?.startedAt;
    } catch {}
    if (typeof at === 'number' && now - at >= -DAY_MS && now - at <= STARTED_DAYS * DAY_MS) return true;
    await clearStarted();
  } catch {}
  return false;
}

/**
 * Frågar Google Play om köpet, sparar svaret och bekräftar köp som inte är bekräftade. Kastar aldrig.
 * Bara ett lyckat svar utan köp tar bort det sparade. Vid fel ligger det kvar (se isRecordValid).
 * Markeringen om påbörjat köp tas bort när köpet är bekräftat. Ett tomt svar räcker inte, eftersom köpet
 * kan vara på väg. Då ligger den kvar tills användaren avbryter eller STARTED_DAYS har gått.
 */
export async function checkPremium(): Promise<PremiumStatus> {
  if (!billingSupported()) return 'unavailable';
  try {
    return await withStore(async () => {
      const purchases = await readPurchases();
      const status = statusFor(purchases);
      // Spara före bekräftelsen: avbryts appen här görs ett nytt försök vid nästa start.
      await saveRecord(status === 'active');
      let confirmed = true;
      for (const p of purchases) {
        if (!isOurs(p) || p.state !== 'purchased' || p.acknowledged) continue;
        await acknowledge(p).catch(() => {
          confirmed = false;
        });
      }
      if (status === 'active') {
        // Misslyckas bekräftelsen behålls Premium. Markeringen gör att nästa start försöker igen,
        // i stället för att vänta ett dygn (isCheckDue).
        if (confirmed) await clearStarted();
        else if (!(await hasStarted(Date.now()))) await saveStarted();
      }
      return status;
    });
  } catch {
    return 'error';
  }
}

/** Ett baspaket så som Google Play erbjuder det. Priset är Google Plays egen text, aldrig vår. */
export type Plan = { id: 'monthly' | 'yearly'; price: string; trialDays: number | null; offerToken: string };

const trialDays = (period: string) => {
  const m = /^P(\d+)([DW])$/.exec(period);
  return m ? Number(m[1]) * (m[2] === 'W' ? 7 : 1) : null;
};

/** Månad och år ur Google Plays svar. Provperioden tas med bara om Google Play erbjuder den. */
export function plansFrom(offers: SubscriptionOffer[]): Plan[] {
  const plans: Plan[] = [];
  for (const id of ['monthly', 'yearly'] as const) {
    let base: Plan | undefined;
    let trial: Plan | undefined;
    for (const o of offers) {
      const phases = o.pricingPhasesAndroid?.pricingPhaseList ?? [];
      if (o.basePlanIdAndroid !== id || !o.offerTokenAndroid || !phases.length) continue;
      const plan = { id, price: phases[phases.length - 1].formattedPrice, offerToken: o.offerTokenAndroid };
      // Baspaketet har bara det vanliga priset. Andra erbjudanden än en gratis provperiod visas inte.
      if (phases.length === 1) base ??= { ...plan, trialDays: null };
      else if (phases.length === 2 && Number(phases[0].priceAmountMicros) === 0) {
        const days = trialDays(phases[0].billingPeriod);
        if (days) trial ??= { ...plan, trialDays: days * (phases[0].billingCycleCount || 1) };
      }
    }
    const best = trial ?? base;
    if (best) plans.push(best);
  }
  return plans;
}

const readPlans = async () => plansFrom(await readOffers(PREMIUM_PRODUCT_ID));

/** Baspaketen som går att köpa. Tom lista: Premium är inte till salu. Kastar utan kontakt. */
export const loadPlans = () => withStore(readPlans);

/**
 * Öppnar köprutan för det baspaket som visades. Erbjudandet läses på nytt, och har pris eller provperiod
 * ändrats öppnas ingen köpruta. Om köpet gick igenom avgörs sedan av checkPremium. Kastar aldrig.
 */
export async function startPurchase(shown: Plan): Promise<'closed' | 'cancelled' | 'changed' | 'error'> {
  if (!billingSupported()) return 'error';
  try {
    return await withStore(async () => {
      const plan = (await readPlans()).find((p) => p.id === shown.id);
      if (!plan || plan.price !== shown.price || plan.trialDays !== shown.trialDays) return 'changed';
      await saveStarted();
      const { cancelled } = await openPurchase(PREMIUM_PRODUCT_ID, plan.offerToken);
      return cancelled ? 'cancelled' : 'closed';
    });
  } catch {
    return 'error';
  }
}
