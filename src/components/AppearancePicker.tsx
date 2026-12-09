import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APPEARANCE_OPTIONS, radius, spacing, type Colors } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

/** Inställningar → Utseende: automatiskt efter tid, följ telefonen, alltid ljust eller alltid mörkt. */
export default function AppearancePicker() {
  const styles = useStyles(makeStyles);
  const { pref, setPref, scheme } = useTheme();
  return (
    <View style={styles.card} accessibilityRole="radiogroup">
      {APPEARANCE_OPTIONS.map((o, i) => {
        const on = pref === o.value;
        return (
          <Pressable
            key={o.value}
            onPress={() => setPref(o.value)}
            style={({ pressed }) => [styles.row, i > 0 && styles.divider, pressed && styles.pressed]}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.label}
          >
            <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.dot} />}</View>
            <View style={styles.flex}>
              <Text style={styles.label}>{o.label}</Text>
              <Text style={styles.hint}>{o.hint}</Text>
            </View>
          </Pressable>
        );
      })}
      <Text style={styles.now}>{`Just nu: ${scheme === 'dark' ? 'mörkt tema (Nattberedskap)' : 'ljust tema (Dagberedskap)'}`}</Text>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
    divider: { borderTopWidth: 1, borderTopColor: colors.border },
    radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
    radioOn: { borderColor: colors.primary },
    dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
    label: { fontSize: 15, fontWeight: '600', color: colors.text },
    hint: { fontSize: 13, color: colors.muted, marginTop: 2 },
    now: { fontSize: 12, color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.sm },
  });
