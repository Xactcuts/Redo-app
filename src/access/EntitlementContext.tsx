// REDO – vilken nivå användaren har.
//
// Ordning: 1. utvecklarinställningen (AsyncStorage DEV_TIER_KEY), som bara läses när __DEV__ är sant eller
// när testbygget tillåter det (testBuild.ts). 2. ett aktivt köp i Google Play (src/billing/premium.ts).
// 3. annars 'free'. Fas 4 lägger till organisationens medlemskap.
//
// Google Play kontaktas av sig självt bara när Premium redan är sparat på telefonen (högst en gång per dygn)
// eller när ett köp är påbörjat (längst 3 dagar). Annars sker det först när användaren öppnar Nivåer, köper
// eller trycker på Återställ köp, via refreshPremium och buyPremium (beslut 2026-12-17).
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { checkPremium, clearStarted, hasStarted, isCheckDue, isRecordValid, loadRecord, startPurchase, type Plan, type PremiumStatus } from '../billing/premium';
import { canOverrideTier } from './override';
import { atLeast, hasAccess as routeAccess, isTier, type Route, type Tier } from './tiers';

/** Prefixet 'devTier:' finns i LOCAL_PREFIXES, så "Rensa data på telefonen" återställer nivån. */
export const DEV_TIER_KEY = 'devTier:override';

export type TierSource = 'default' | 'dev' | 'play';

/** changed: priset eller provperioden hade ändrats, så inget köp startade. failed: inget köp syns än. */
export type BuyResult = 'active' | 'pending' | 'cancelled' | 'changed' | 'failed';

type EntitlementValue = {
  tier: Tier;
  source: TierSource;
  hasAccess: (route: Route) => boolean;
  allows: (need: Tier) => boolean;
  /** Får nivån väljas för hand (utvecklare och testbygge)? */
  canOverride: boolean;
  setDevTier: (tier: Tier | null) => void;
  /** Frågar Google Play om köpet. Anropas bara från Nivåer, Återställ köp och efter ett köp. */
  refreshPremium: () => Promise<PremiumStatus>;
  /** Öppnar Google Plays köpruta och läser sedan köpet. Anropas bara från köpknapparna i Nivåer. */
  buyPremium: (plan: Plan) => Promise<BuyResult>;
};

export { canOverrideTier };

/**
 * Tolkar det sparade värdet. Nivån Plus togs bort 2026-12-11, och allt den gav ingår i Premium,
 * så ett sparat 'plus' blir 'premium'. Okända värden ger null (gratis).
 */
export const parseStoredTier = (v: unknown): Tier | null => (v === 'plus' ? 'premium' : isTier(v) ? v : null);

type Store = Pick<EntitlementValue, 'refreshPremium' | 'buyPremium'>;
const noStore: Store = {
  refreshPremium: () => Promise.resolve('unavailable'),
  buyPremium: () => Promise.resolve('failed'),
};

const valueFor = (
  tier: Tier,
  source: TierSource,
  canOverride: boolean,
  setDevTier: (t: Tier | null) => void,
  store: Store = noStore,
): EntitlementValue => ({
  tier,
  source,
  hasAccess: (route) => routeAccess(tier, route),
  allows: (need) => atLeast(tier, need),
  canOverride,
  setDevTier,
  ...store,
});

// Utan provider (t.ex. i tester) är nivån gratis.
const EntitlementContext = createContext<EntitlementValue>(valueFor('free', 'default', false, () => {}));

export function EntitlementProvider({ children }: { children: React.ReactNode }) {
  const canOverride = canOverrideTier();
  const [devTier, setDevTierState] = useState<Tier | null>(null);
  const [premium, setPremium] = useState(false);
  const checking = useRef<Promise<PremiumStatus> | null>(null);

  const refreshPremium = useCallback(() => {
    if (!checking.current) {
      checking.current = (async () => {
        const status = await checkPremium();
        // Utan svar gäller det sparade köpet, i högst OFFLINE_DAYS dagar.
        setPremium(status === 'active' || (status === 'error' && isRecordValid(await loadRecord(), Date.now())));
        return status;
      })().finally(() => {
        checking.current = null;
      });
    }
    return checking.current;
  }, []);

  const buyPremium = useCallback(
    async (plan: Plan): Promise<BuyResult> => {
      const outcome = await startPurchase(plan);
      if (outcome === 'changed') return 'changed';
      // En kontroll som började före köpet kan ha missat det. Vänta ut den och läs på nytt.
      if (checking.current) await checking.current;
      const status = await refreshPremium();
      if (status === 'active' || status === 'pending') return status;
      if (outcome !== 'cancelled') return 'failed';
      if (status === 'none') await clearStarted();
      return 'cancelled';
    },
    [refreshPremium],
  );

  // Vid start och när appen kommer tillbaka: bara den som har ett påbörjat köp, eller har sparat Premium som
  // inte är kontrollerat det senaste dygnet, ansluter till Google Play.
  useEffect(() => {
    const check = async () => {
      const started = await hasStarted(Date.now());
      const record = await loadRecord();
      if (checking.current) return;
      setPremium(isRecordValid(record, Date.now()));
      if (started || (record && isCheckDue(record, Date.now()))) await refreshPremium();
    };
    check();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') check();
    });
    return () => sub.remove();
  }, [refreshPremium]);

  useEffect(() => {
    if (!canOverride) return;
    AsyncStorage.getItem(DEV_TIER_KEY)
      .then((v) => {
        const t = parseStoredTier(v);
        if (!t) return;
        setDevTierState(t);
        // Skriv över det gamla värdet så att 'plus' inte ligger kvar.
        if (t !== v) return AsyncStorage.setItem(DEV_TIER_KEY, t);
      })
      .catch(() => {});
  }, [canOverride]);

  const setDevTier = useCallback(
    (t: Tier | null) => {
      if (!canOverride) return;
      setDevTierState(t);
      (t ? AsyncStorage.setItem(DEV_TIER_KEY, t) : AsyncStorage.removeItem(DEV_TIER_KEY)).catch(() => {});
    },
    [canOverride],
  );

  const value = useMemo(() => {
    const store = { refreshPremium, buyPremium };
    if (canOverride && devTier) return valueFor(devTier, 'dev', true, setDevTier, store);
    return premium
      ? valueFor('premium', 'play', canOverride, setDevTier, store)
      : valueFor('free', 'default', canOverride, setDevTier, store);
  }, [canOverride, devTier, premium, setDevTier, refreshPremium, buyPremium]);
  return <EntitlementContext.Provider value={value}>{children}</EntitlementContext.Provider>;
}

/** Fast nivå, för tester och förhandsvisningar. */
export function StaticEntitlement({ tier, children }: { tier: Tier; children: React.ReactNode }) {
  const value = useMemo(() => valueFor(tier, 'dev', false, () => {}), [tier]);
  return <EntitlementContext.Provider value={value}>{children}</EntitlementContext.Provider>;
}

export const useEntitlement = () => useContext(EntitlementContext);
