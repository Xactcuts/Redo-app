// REDO – reglerna för när ett köp ger Premium (docs/PLAN_PREMIUM_BILLING.md). Ingen React här.
//
// Google Play på telefonen är källan. Bara produkten och tiden för senaste lyckade kontroll sparas, så att
// Premium fungerar utan nät i högst OFFLINE_DAYS dagar. Inget kvitto och ingen köptoken sparas.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { acknowledge, billingSupported, readPurchases, withStore, type StorePurchase } from './store';

/** Prenumerationen i Google Play. Baspaketen är monthly och yearly, och båda ger Premium. */
export const PREMIUM_PRODUCT_ID = 'redo_premium';

/** Så länge gäller Premium efter senaste lyckade kontroll (beslut 2026-12-17). */
export const OFFLINE_DAYS = 30;

/** Prefixet 'premium:' finns i LOCAL_PREFIXES, så att det rensas med övrig lokal data. */
export const PREMIUM_KEY = 'premium:device';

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

/**
 * Frågar Google Play om köpet, sparar svaret och bekräftar köp som inte är bekräftade. Kastar aldrig.
 * Bara ett lyckat svar utan köp tar bort det sparade. Vid fel ligger det kvar (se isRecordValid).
 */
export async function checkPremium(): Promise<PremiumStatus> {
  if (!billingSupported()) return 'unavailable';
  try {
    return await withStore(async () => {
      const purchases = await readPurchases();
      const status = statusFor(purchases);
      // Spara före bekräftelsen: avbryts appen här görs ett nytt försök vid nästa start.
      await saveRecord(status === 'active');
      for (const p of purchases) {
        // Misslyckas bekräftelsen behålls Premium, och nästa kontroll försöker igen.
        if (isOurs(p) && p.state === 'purchased' && !p.acknowledged) await acknowledge(p).catch(() => {});
      }
      return status;
    });
  } catch {
    return 'error';
  }
}
