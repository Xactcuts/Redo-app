import React from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Helpline } from '../data/support';
import { type Colors, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

/** Frågar alltid innan appen ringer, så att ingen ringer av misstag. */
export function callHelpline(h: Helpline) {
  if (!h.tel) return;
  Alert.alert(`Ringa ${h.title}?`, 'Du kommer att lämna appen och ringa.', [
    { text: 'Avbryt', style: 'cancel' },
    { text: 'Ring', onPress: () => Linking.openURL(`tel:${h.tel}`) },
  ]);
}

export default function HelplineList({ lines, tone = 'warm' }: { lines: Helpline[]; tone?: 'warm' | 'calm' }) {
  const styles = useStyles(makeStyles);
  return (
    <View>
      {lines.map((h) => (
        <View key={h.title} style={[styles.row, tone === 'calm' && styles.rowCalm]}>
          <View style={styles.flex}>
            <Text style={styles.title}>{h.title}</Text>
            <Text style={styles.text}>{h.text}</Text>
          </View>
          {h.url && (
            <Pressable
              onPress={() => Linking.openURL(h.url!)}
              style={({ pressed }) => [styles.action, styles.actionSoft, pressed && styles.pressed]}
              accessibilityRole="link"
              accessibilityLabel={`Öppna webbplatsen för ${h.title}`}
            >
              <Text style={styles.actionSoftText}>Webb</Text>
            </Pressable>
          )}
          {h.tel && (
            <Pressable
              onPress={() => callHelpline(h)}
              style={({ pressed }) => [styles.action, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`Ring ${h.title}`}
            >
              <Text style={styles.actionText}>Ring</Text>
            </Pressable>
          )}
        </View>
      ))}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowCalm: { borderColor: colors.border, backgroundColor: colors.background },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  text: { fontSize: 13, color: colors.muted, marginTop: 2, lineHeight: 18 },
  action: { backgroundColor: colors.primary, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, marginLeft: spacing.sm },
  actionText: { color: colors.onPrimary, fontWeight: '700', fontSize: 14 },
  actionSoft: { backgroundColor: colors.primarySoft },
  actionSoftText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  pressed: { opacity: 0.7 },
});
