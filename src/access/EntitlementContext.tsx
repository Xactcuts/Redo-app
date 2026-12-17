// REDO – vilken nivå användaren har.
//
// Ordning: 1. utvecklarinställningen (AsyncStorage DEV_TIER_KEY), som bara läses när __DEV__ är sant eller
// när testbygget tillåter det (testBuild.ts). 2. ett aktivt köp i Google Play (src/billing/premium.ts).
// 3. annars 'free'. Fas 4 lägger till organisationens medlemskap.
//
// Google Play kontaktas av sig självt bara när Premium redan är sparat på telefonen. Annars sker det först
// när användaren öppnar Nivåer eller trycker på Återställ köp, via refreshPremium (beslut 2026-12-17).
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { checkPremium, isRecordValid, loadRecord, type PremiumStatus } from '../billing/premium';
import { canOverrideTier } from './override';
import { atLeast, hasAccess as routeAccess, isTier, type Route, type Tier } from './tiers';

/** Prefixet 'devTier:' finns i LOCAL_PREFIXES, så "Rensa data på telefonen" återställer nivån. */
export const DEV_TIER_KEY = 'devTier:override';

export type TierSource = 'default' | 'dev' | 'play';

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
};

export { canOverrideTier };

/**
 * Tolkar det sparade värdet. Nivån Plus togs bort 2026-12-11, och allt den gav ingår i Premium,
 * så ett sparat 'plus' blir 'premium'. Okända värden ger null (gratis).
 */
export const parseStoredTier = (v: unknown): Tier | null => (v === 'plus' ? 'premium' : isTier(v) ? v : null);

const noStore = () => Promise.resolve<PremiumStatus>('unavailable');

const valueFor = (
  tier: Tier,
  source: TierSource,
  canOverride: boolean,
  setDevTier: (t: Tier | null) => void,
  refreshPremium: () => Promise<PremiumStatus> = noStore,
): EntitlementValue => ({
  tier,
  source,
  hasAccess: (route) => routeAccess(tier, route),
  allows: (need) => atLeast(tier, need),
  canOverride,
  setDevTier,
  refreshPremium,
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

  // Vid start och när appen kommer tillbaka: bara den som redan har sparat Premium ansluter till Google Play.
  useEffect(() => {
    const check = async () => {
      const record = await loadRecord();
      if (checking.current) return;
      setPremium(isRecordValid(record, Date.now()));
      if (record) await refreshPremium();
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
    if (canOverride && devTier) return valueFor(devTier, 'dev', true, setDevTier, refreshPremium);
    return premium
      ? valueFor('premium', 'play', canOverride, setDevTier, refreshPremium)
      : valueFor('free', 'default', canOverride, setDevTier, refreshPremium);
  }, [canOverride, devTier, premium, setDevTier, refreshPremium]);
  return <EntitlementContext.Provider value={value}>{children}</EntitlementContext.Provider>;
}

/** Fast nivå, för tester och förhandsvisningar. */
export function StaticEntitlement({ tier, children }: { tier: Tier; children: React.ReactNode }) {
  const value = useMemo(() => valueFor(tier, 'dev', false, () => {}), [tier]);
  return <EntitlementContext.Provider value={value}>{children}</EntitlementContext.Provider>;
}

export const useEntitlement = () => useContext(EntitlementContext);
