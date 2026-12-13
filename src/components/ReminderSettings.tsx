import React, { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { REMINDERS, type ReminderId } from '../data/reminders';
import { ensureReminderPermission, loadEnabled, remindersSupported, saveEnabled } from '../reminders/native';
import { type Colors, radius, spacing } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

/** Säsongspåminnelser i Inställningar (modul 38). Alla är av från början. */
export default function ReminderSettings() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const supported = remindersSupported();
  const [enabled, setEnabled] = useState<ReminderId[]>([]);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    let alive = true;
    loadEnabled().then((ids) => alive && setEnabled(ids));
    return () => {
      alive = false;
    };
  }, []);

  const toggle = async (id: ReminderId, on: boolean) => {
    if (on && !(await ensureReminderPermission())) {
      setDenied(true);
      return;
    }
    setDenied(false);
    const next = on ? [...enabled.filter((x) => x !== id), id] : enabled.filter((x) => x !== id);
    setEnabled(next);
    saveEnabled(next).catch(() => {});
  };

  if (!supported) {
    return (
      <View style={styles.card}>
        <Text style={styles.label}>Kommer snart</Text>
        <Text style={styles.hint}>Påminnelserna finns än så länge bara på Android.</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.hint}>
        Lugna påminnelser som en notis på telefonen. De läggs bara in här på telefonen – inget skickas någonstans.
      </Text>
      {REMINDERS.map((r) => {
        const on = enabled.includes(r.id);
        return (
          <View key={r.id} style={styles.row}>
            <View style={styles.flex}>
              <Text style={styles.label}>{r.title}</Text>
              <Text style={styles.hint}>{r.when}</Text>
            </View>
            <Switch
              value={on}
              onValueChange={(v) => toggle(r.id, v)}
              accessibilityLabel={`Påminnelse: ${r.title}`}
              trackColor={{ true: colors.primary, false: colors.border }}
            />
          </View>
        );
      })}
      {denied && (
        <View style={styles.denied} accessibilityLiveRegion="polite">
          <Text style={styles.deniedText}>Notiser är inte tillåtna för REDO. Du kan tillåta dem i telefonens inställningar.</Text>
          <Pressable onPress={() => Linking.openSettings()} style={({ pressed }) => [styles.link, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={styles.linkText}>Öppna inställningarna ›</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
    label: { fontSize: 16, fontWeight: '700', color: colors.text },
    hint: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
    denied: { marginTop: spacing.md, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.accent },
    deniedText: { fontSize: 14, color: colors.onAccent, lineHeight: 20 },
    link: { marginTop: spacing.sm },
    linkText: { color: colors.onAccent, fontWeight: '800', fontSize: 15 },
  });
