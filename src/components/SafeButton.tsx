import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../auth/AuthContext';
import { EMPTY_SAFE, groupSmsUrl, loadSafe, safeText, sendable, type SafeSettings } from '../data/safeMessage';
import { getPosition, mapLink, type Position } from '../utils/location';
import { type Colors, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

const POSITION_TIMEOUT_MS = 10000;

/** Hämtar positionen, men väntar högst 10 sekunder – beskedet ska inte fastna på GPS:en. */
export async function quickPosition(): Promise<Position | null> {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), POSITION_TIMEOUT_MS));
  return Promise.race([getPosition().catch(() => null), timeout]);
}

/** Öppnar sms-appen med "Jag är i säkerhet" till alla sparade mottagare. Användaren skickar själv. */
export async function sendSafe(settings: SafeSettings) {
  const to = sendable(settings).map((c) => c.phone);
  let pos: Position | null = null;
  if (settings.includePosition) {
    pos = await quickPosition();
    if (!pos) Alert.alert('Ingen position', 'Positionen gick inte att hämta. Meddelandet skickas utan plats.');
  }
  const body = safeText(pos ? { latitude: pos.latitude, longitude: pos.longitude, link: mapLink(pos.latitude, pos.longitude) } : undefined);
  await Linking.openURL(groupSmsUrl(to, body)).catch(() => Alert.alert('Det gick inte att öppna sms', 'Skriv ett sms själv: "Jag är i säkerhet."'));
}

/**
 * Stor knapp på startsidan (modul 32). Ett tryck öppnar ett färdigt sms när mottagare finns,
 * annars skärmen där man väljer mottagare. Grön, aldrig röd – rött är bara för SOS och larm.
 */
export default function SafeButton({ onEdit }: { onEdit: () => void }) {
  const styles = useStyles(makeStyles);
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [settings, setSettings] = useState<SafeSettings>(EMPTY_SAFE);
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      loadSafe(uid).then((s) => alive && setSettings(s));
      return () => {
        alive = false;
      };
    }, [uid]),
  );

  const count = sendable(settings).length;
  const press = async () => {
    if (count === 0) return onEdit();
    setBusy(true);
    await sendSafe(settings);
    setBusy(false);
  };

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={press}
        disabled={busy}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={count ? `Jag är i säkerhet – skicka sms till ${count} ${count === 1 ? 'person' : 'personer'}` : 'Jag är i säkerhet – välj vem som ska få beskedet'}
      >
        <Text style={styles.emoji}>✅</Text>
        <View style={styles.flex}>
          <Text style={styles.title}>Jag är i säkerhet</Text>
          <Text style={styles.text}>
            {busy
              ? 'Hämtar position …'
              : count
                ? `Ett tryck – färdigt sms till ${count} ${count === 1 ? 'person' : 'personer'}`
                : 'Välj vem som ska få beskedet'}
          </Text>
        </View>
        {busy && <ActivityIndicator color={styles.text.color} />}
      </Pressable>
      {count > 0 && (
        <Pressable onPress={onEdit} style={({ pressed }) => [styles.edit, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.editText}>Ändra mottagare ›</Text>
        </Pressable>
      )}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    wrap: { marginBottom: spacing.md },
    button: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.successBg, borderRadius: radius.lg, paddingVertical: spacing.md + 4, paddingHorizontal: spacing.lg },
    emoji: { fontSize: 30, marginRight: spacing.md },
    title: { fontSize: 20, fontWeight: '800', color: colors.onSuccess },
    text: { fontSize: 14, color: colors.onSuccess, marginTop: 2 },
    edit: { alignSelf: 'flex-end', paddingVertical: 6 },
    editText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  });
