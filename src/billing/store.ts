// REDO – kontakten med Google Play (docs/PLAN_PREMIUM_BILLING.md).
//
// Enda filen som använder react-native-iap. Biblioteket laddas först när det behövs, och appen ansluter
// bara när användaren öppnar Nivåer, trycker på Återställ köp, har påbörjat ett köp eller redan har sparat
// Premium (beslut 2026-12-17). Anledning: Play Billing skickar tekniska loggar till Google när det används.
// Anslutningen stängs när ingen använder den längre.
import { Platform } from 'react-native';
import type { ProductSubscription, Purchase, SubscriptionOffer } from 'react-native-iap';

const iap = () => require('react-native-iap') as typeof import('react-native-iap');

/** Google Play svarar inte alltid. Efter den här tiden räknas anropet som misslyckat. */
export const STORE_TIMEOUT_MS = 20000;

/** Köp finns bara på Android än. */
export const billingSupported = () => Platform.OS === 'android';

export type StorePurchase = {
  productId: string;
  state: 'purchased' | 'pending' | 'unknown';
  acknowledged: boolean;
  /** Pausad eller spärrad för att betalningen misslyckats – ger aldrig Premium. */
  suspended: boolean;
  raw: Purchase;
};

function withTimeout<T>(p: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('Google Play svarar inte')), STORE_TIMEOUT_MS);
  });
  return Promise.race([p, limit]).finally(() => clearTimeout(timer));
}

let users = 0;
// Anslutning och frånkoppling körs en i taget, så att en stängning inte avbryter nästa användare.
let queue: Promise<unknown> = Promise.resolve();
const inTurn = <T>(fn: () => Promise<T>): Promise<T> => {
  const next = queue.then(fn);
  queue = next.catch(() => {});
  return next;
};

/** Ansluter till Google Play, kör fn och kopplar från när ingen annan använder anslutningen. */
export async function withStore<T>(fn: () => Promise<T>): Promise<T> {
  users += 1;
  try {
    const connected = await inTurn(() => withTimeout(iap().initConnection()));
    if (!connected) throw new Error('Ingen kontakt med Google Play');
    return await fn();
  } finally {
    users -= 1;
    inTurn(async () => {
      if (users === 0) await withTimeout(iap().endConnection());
    }).catch(() => {});
  }
}

/** Köpen som Google Play känner till. Kastar vid fel – en tom lista betyder att inget köp finns. */
export async function readPurchases(): Promise<StorePurchase[]> {
  const list = await withTimeout(iap().getAvailablePurchases());
  return list.map((p) => ({
    productId: p.productId,
    state: p.purchaseState,
    acknowledged: 'isAcknowledgedAndroid' in p && p.isAcknowledgedAndroid === true,
    suspended: 'isSuspendedAndroid' in p && p.isSuspendedAndroid === true,
    raw: p,
  }));
}

/** Baspaketen och erbjudandena som Google Play ger just den här användaren. Tom lista: produkten finns inte. */
export async function readOffers(productId: string): Promise<SubscriptionOffer[]> {
  const list = (await withTimeout(iap().fetchProducts({ skus: [productId], type: 'subs' }))) as ProductSubscription[] | null;
  return list?.find((p) => p.id === productId)?.subscriptionOffers ?? [];
}

/** Så länge väntar vi på ett avbrott som kommer strax efter att köprutan stängts. */
export const CANCEL_WAIT_MS = 500;

/**
 * Öppnar Google Plays köpruta och väntar tills den stängs (ingen tidsgräns, användaren betalar där).
 * Svaret säger bara om användaren avbröt. Om köpet gick igenom läses alltid med readPurchases.
 */
export async function openPurchase(productId: string, offerToken: string): Promise<{ cancelled: boolean }> {
  let code: string | undefined;
  let onError = () => {};
  const failed = new Promise<void>((resolve) => {
    onError = resolve;
  });
  // Biblioteket rapporterar ett avbrutet köp här, inte som ett kastat fel.
  const sub = iap().purchaseErrorListener((e) => {
    code = String(e.code);
    onError();
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const bought = await iap().requestPurchase({
      type: 'subs',
      request: { google: { skus: [productId], subscriptionOffers: [{ sku: productId, offerToken }] } },
    });
    const empty = !bought || (Array.isArray(bought) && bought.length === 0);
    if (empty && !code) {
      await Promise.race([
        failed,
        new Promise<void>((resolve) => {
          timer = setTimeout(resolve, CANCEL_WAIT_MS);
        }),
      ]);
    }
  } finally {
    clearTimeout(timer);
    sub.remove();
  }
  return { cancelled: code === 'user-cancelled' };
}

/** Bekräftar köpet. Utan bekräftelse återbetalar Google köpet inom 3 dagar. */
export const acknowledge = (p: StorePurchase) =>
  withTimeout(iap().finishTransaction({ purchase: p.raw, isConsumable: false }));
