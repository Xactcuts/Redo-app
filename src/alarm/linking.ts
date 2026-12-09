// Larmmodulen – DEMO. Öppnar larmskärmen när användaren trycker på notisen.
import { useEffect, useRef } from 'react';
import { Linking } from 'react-native';
import type { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import type { RootStackParamList } from '../navigation/types';
import { parseAlarmUrl } from './notifier';

/**
 * Lyssnar efter länken från larmnotisen, både när appen startas av notisen och när den redan är
 * igång. Navigerar när navigeringen är redo (`enabled`), t.ex. efter att inloggningen lästs in.
 */
export function useAlarmLinking(navigationRef: NavigationContainerRefWithCurrent<RootStackParamList>, enabled: boolean) {
  const pending = useRef<string | null>(null);

  useEffect(() => {
    const handle = (url: string | null | undefined) => {
      if (url && parseAlarmUrl(url)) pending.current = url;
      flush();
    };
    const flush = () => {
      const target = parseAlarmUrl(pending.current);
      if (!target || !enabled || !navigationRef.isReady()) return;
      pending.current = null;
      navigationRef.navigate('Alarm Demo', target);
    };
    Linking.getInitialURL()
      .then(handle)
      .catch(() => {});
    const sub = Linking.addEventListener('url', (e) => handle(e.url));
    flush();
    // Navigeringen kan bli redo strax efter att appen startat.
    const retry = setInterval(flush, 300);
    const stop = setTimeout(() => clearInterval(retry), 5000);
    return () => {
      sub.remove();
      clearInterval(retry);
      clearTimeout(stop);
    };
  }, [navigationRef, enabled]);
}
