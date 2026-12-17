import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useEntitlement } from '../access/EntitlementContext';
import { TIER_LABEL, TIERS } from '../access/tiers';
import { radius, spacing, type Colors } from '../theme';
import { useStyles } from '../ThemeContext';

/** Inställningar → Testa nivåer. Visas bara när nivån får väljas för hand (__DEV__ eller testbygge). */
export default function TierPicker() {
  const styles = useStyles(makeStyles);
  const { tier, source, canOverride, setDevTier } = useEntitlement();
  if (!canOverride) return null;
  return (
    <View style={styles.card} accessibilityRole="radiogroup">
      <Text style={styles.hint}>Bara för utveckling och testbyggen. Riktiga köp kommer i fas 2.</Text>
      {TIERS.map((t, i) => {
        const on = tier === t;
        return (
          <Pressable
            key={t}
            onPress={() => setDevTier(t === 'free' ? null : t)}
            style={({ pressed }) => [styles.row, i > 0 && styles.divider, pressed && styles.pressed]}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`Testa nivån ${TIER_LABEL[t]}`}
          >
            <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.dot} />}</View>
            <Text style={styles.label}>{TIER_LABEL[t]}</Text>
          </Pressable>
        );
      })}
      <Text style={styles.now}>{source === 'dev' ? `Vald för test: ${TIER_LABEL[tier]}` : source === 'play' ? 'Från köpet i Google Play: Premium' : 'Standard: Gratis'}</Text>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    pressed: { opacity: 0.7 },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
    divider: { borderTopWidth: 1, borderTopColor: colors.border },
    radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
    radioOn: { borderColor: colors.primary },
    dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
    label: { fontSize: 15, fontWeight: '600', color: colors.text },
    hint: { fontSize: 13, color: colors.muted, marginTop: spacing.sm },
    now: { fontSize: 12, color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.sm },
  });
