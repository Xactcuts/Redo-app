// Säsongspåminnelser: öppnar rätt skärm när användaren trycker på notisen, och lägger in
// påminnelserna på nytt varje gång appen startas eller kommer tillbaka från bakgrunden.
import { useEffect, useRef } from 'react';
import { AppState, Linking } from 'react-native';
import type { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation/types';
import { REMINDERS, parseReminderUrl } from '../data/reminders';
import { syncReminders } from './native';

export function useReminders(navigationRef: NavigationContainerRefWithCurrent<RootStackParamList>, enabled: boolean) {
  const pending = useRef<string | null>(null);

  useEffect(() => {
    syncReminders().catch(() => {});
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') syncReminders().catch(() => {});
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const flush = () => {
      const id = parseReminderUrl(pending.current);
      if (!id || !enabled || !navigationRef.isReady()) return;
      pending.current = null;
      const r = REMINDERS.find((x) => x.id === id)!;
      // Skärmarna tar olika parametrar – kontrolleras i src/data/reminders.ts.
      (navigationRef.navigate as (route: string, params?: object) => void)(r.route, r.params);
    };
    const handle = (url: string | null | undefined) => {
      if (url && parseReminderUrl(url)) pending.current = url;
      flush();
    };
    Linking.getInitialURL()
      .then(handle)
      .catch(() => {});
    const sub = Linking.addEventListener('url', (e) => handle(e.url));
    const retry = setInterval(flush, 300);
    const stop = setTimeout(() => clearInterval(retry), 5000);
    return () => {
      sub.remove();
      clearInterval(retry);
      clearTimeout(stop);
    };
  }, [navigationRef, enabled]);
}
