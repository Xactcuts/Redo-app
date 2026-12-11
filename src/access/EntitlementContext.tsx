// REDO – vilken nivå användaren har.
//
// Fas 1: nivån kommer bara från utvecklarinställningen (AsyncStorage DEV_TIER_KEY), som läses
// när __DEV__ är sant eller när testbygget tillåter det (testBuild.ts). Annars är nivån 'free'.
// Fas 2 byter källan mot RevenueCat (köp), fas 4 mot organisationens medlemskap.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ALLOW_TIER_OVERRIDE } from './testBuild';
import { atLeast, hasAccess as routeAccess, isTier, type Route, type Tier } from './tiers';

/** Prefixet 'devTier:' finns i LOCAL_PREFIXES, så "Rensa data på telefonen" återställer nivån. */
export const DEV_TIER_KEY = 'devTier:override';

export type TierSource = 'default' | 'dev';

type EntitlementValue = {
  tier: Tier;
  source: TierSource;
  hasAccess: (route: Route) => boolean;
  allows: (need: Tier) => boolean;
  /** Får nivån väljas för hand (utvecklare och testbygge)? */
  canOverride: boolean;
  setDevTier: (tier: Tier | null) => void;
};

export const canOverrideTier = () => __DEV__ || ALLOW_TIER_OVERRIDE;

/**
 * Tolkar det sparade värdet. Nivån Plus togs bort 2026-12-11, och allt den gav ingår i Premium,
 * så ett sparat 'plus' blir 'premium'. Okända värden ger null (gratis).
 */
export const parseStoredTier = (v: unknown): Tier | null => (v === 'plus' ? 'premium' : isTier(v) ? v : null);

const valueFor = (tier: Tier, source: TierSource, canOverride: boolean, setDevTier: (t: Tier | null) => void): EntitlementValue => ({
  tier,
  source,
  hasAccess: (route) => routeAccess(tier, route),
  allows: (need) => atLeast(tier, need),
  canOverride,
  setDevTier,
});

// Utan provider (t.ex. i tester) är nivån gratis.
const EntitlementContext = createContext<EntitlementValue>(valueFor('free', 'default', false, () => {}));

export function EntitlementProvider({ children }: { children: React.ReactNode }) {
  const canOverride = canOverrideTier();
  const [devTier, setDevTierState] = useState<Tier | null>(null);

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

  const value = useMemo(
    () => (canOverride && devTier ? valueFor(devTier, 'dev', true, setDevTier) : valueFor('free', 'default', canOverride, setDevTier)),
    [canOverride, devTier, setDevTier],
  );
  return <EntitlementContext.Provider value={value}>{children}</EntitlementContext.Provider>;
}

/** Fast nivå, för tester och förhandsvisningar. */
export function StaticEntitlement({ tier, children }: { tier: Tier; children: React.ReactNode }) {
  const value = useMemo(() => valueFor(tier, 'dev', false, () => {}), [tier]);
  return <EntitlementContext.Provider value={value}>{children}</EntitlementContext.Provider>;
}

export const useEntitlement = () => useContext(EntitlementContext);
