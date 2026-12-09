// REDO – temat för hela appen.
// Byter mellan ljust och mörkt efter klockslag (07:00/21:00), efter telefonen eller enligt
// användarens val under Inställningar → Utseende. Valet sparas lokalt.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  lightColors,
  msUntilNextSwitch,
  palettes,
  resolveScheme,
  type AppearancePref,
  type Colors,
  type Scheme,
} from './theme';

export const APPEARANCE_KEY = 'appearance';

type ThemeValue = {
  colors: Colors;
  scheme: Scheme;
  pref: AppearancePref;
  setPref: (pref: AppearancePref) => void;
};

// Utan provider (t.ex. i tester) används det ljusa temat.
const ThemeContext = createContext<ThemeValue>({
  colors: lightColors,
  scheme: 'light',
  pref: 'auto',
  setPref: () => {},
});

const isPref = (v: unknown): v is AppearancePref => v === 'auto' || v === 'system' || v === 'light' || v === 'dark';
const systemScheme = (): Scheme | null => {
  const s = Appearance.getColorScheme();
  return s === 'dark' || s === 'light' ? s : null;
};

const defaultNow = () => new Date();

export function ThemeProvider({ children, now = defaultNow }: { children: React.ReactNode; now?: () => Date }) {
  const [pref, setPrefState] = useState<AppearancePref>('auto');
  const [system, setSystem] = useState<Scheme | null>(systemScheme);
  const [scheme, setScheme] = useState<Scheme>(() => resolveScheme('auto', systemScheme(), now()));

  // Läs sparat val.
  useEffect(() => {
    AsyncStorage.getItem(APPEARANCE_KEY)
      .then((v) => isPref(v) && setPrefState(v))
      .catch(() => {});
  }, []);

  const recompute = useCallback(() => setScheme(resolveScheme(pref, system, now())), [pref, system, now]);

  useEffect(() => {
    recompute();
    // Byt direkt när klockan passerar 07:00 eller 21:00 medan appen är öppen.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      timer = setTimeout(() => {
        recompute();
        schedule();
      }, msUntilNextSwitch(now()) + 50);
    };
    if (pref === 'auto' || (pref === 'system' && system === null)) schedule();
    // Kontrollera igen när appen kommer tillbaka från bakgrunden.
    const app = AppState.addEventListener('change', (s) => s === 'active' && recompute());
    return () => {
      if (timer) clearTimeout(timer);
      app?.remove?.();
    };
  }, [pref, system, now, recompute]);

  // Telefonens ljusa/mörka läge.
  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) =>
      setSystem(colorScheme === 'dark' || colorScheme === 'light' ? colorScheme : null),
    );
    return () => sub.remove();
  }, []);

  const setPref = useCallback((p: AppearancePref) => {
    setPrefState(p);
    AsyncStorage.setItem(APPEARANCE_KEY, p).catch(() => {});
  }, []);

  const value = useMemo(() => ({ colors: palettes[scheme], scheme, pref, setPref }), [scheme, pref, setPref]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

type StyleFactory<T> = (colors: Colors) => T;
const cache = new WeakMap<StyleFactory<unknown>, Partial<Record<Scheme, unknown>>>();

/**
 * Stilar som följer temat. Skapas en gång per tema och sparas.
 * Användning: `const makeStyles = (c: Colors) => StyleSheet.create({...})`
 * och i komponenten `const styles = useStyles(makeStyles)`.
 */
export function useStyles<T>(factory: StyleFactory<T>): T {
  const { colors } = useTheme();
  let entry = cache.get(factory as StyleFactory<unknown>);
  if (!entry) {
    entry = {};
    cache.set(factory as StyleFactory<unknown>, entry);
  }
  if (!entry[colors.scheme]) entry[colors.scheme] = factory(colors);
  return entry[colors.scheme] as T;
}
