// REDO – Återställ köp. Används i Nivåer och i UpgradePrompt, och svarar alltid med en ruta.
import { useCallback, useState } from 'react';
import { Alert, Linking } from 'react-native';
import { useEntitlement } from '../access/EntitlementContext';
import { MANAGE_URL, type PremiumStatus } from './premium';

/** Beslut 2026-12-17: en sen betalning hämtas först när användaren öppnar Nivåer igen. */
export const PENDING_TITLE = 'Betalningen väntar';
export const PENDING_TEXT =
  'Google Play väntar på att betalningen ska bli klar. Öppna Nivåer igen när betalningen är klar, så låses Premium upp. Google betalar tillbaka köpet om du inte öppnar Nivåer inom 3 dagar efter att betalningen är klar.';

export const RESTORE_ANSWER: Record<PremiumStatus, [title: string, text: string]> = {
  active: ['Premium är återställt', 'Vi hittade ditt köp i Google Play. Premium är upplåst.'],
  pending: [PENDING_TITLE, PENDING_TEXT],
  none: [
    'Inget köp hittades',
    'Google Play har inget aktivt köp av Premium på den här telefonen. Kontrollera att du använder samma Google-konto som du köpte med. Om en betalning har misslyckats kan du ordna den i Google Play: tryck på din profilbild och välj Betalningar och prenumerationer.',
  ],
  error: ['Ingen kontakt med Google Play', 'Kontrollera att du har nät och försök igen. Allt som är gratis fungerar som vanligt.'],
  unavailable: ['Köp finns inte här än', 'Det går ännu inte att köpa eller återställa Premium på den här telefonen.'],
};

export function useRestorePurchase() {
  const { refreshPremium } = useEntitlement();
  const [restoring, setRestoring] = useState(false);
  const restore = useCallback(async () => {
    setRestoring(true);
    const status = await refreshPremium();
    setRestoring(false);
    Alert.alert(...RESTORE_ANSWER[status]);
    return status;
  }, [refreshPremium]);
  return { restoring, restore };
}

/** Uppsägning, byte mellan månad och år och misslyckade betalningar sköts i Google Play. */
export const openManage = () =>
  Linking.openURL(MANAGE_URL).catch(() =>
    Alert.alert('Det gick inte att öppna Google Play', 'Öppna Google Play själv, tryck på din profilbild och välj Betalningar och prenumerationer.'),
  );
