import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useEntitlement } from '../access/EntitlementContext';
import { DEMO_PLACES, demoPlace, getDemoPlace, setDemoPlace } from '../data/demoPosition';
import { radius, spacing, type Colors } from '../theme';
import { useStyles } from '../ThemeContext';

const OPTIONS: { id: string | null; label: string }[] = [{ id: null, label: 'Av' }, ...DEMO_PLACES.map((p) => ({ id: p.id, label: p.label }))];

/**
 * Inställningar → Demoposition. Visas bara när nivån får väljas för hand (__DEV__ eller testbygge).
 * Markeringen "Demoposition" visas bara här – övriga skärmar visar positionen som vanligt.
 */
export default function DemoPositionPicker() {
  const styles = useStyles(makeStyles);
  const { canOverride } = useEntitlement();
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!canOverride) return;
    let alive = true;
    getDemoPlace().then((p) => alive && setSelected(p?.id ?? null));
    return () => {
      alive = false;
    };
  }, [canOverride]);

  if (!canOverride) return null;

  const choose = async (id: string | null) => {
    if (await setDemoPlace(id)) setSelected(id);
  };
  const current = demoPlace(selected);

  return (
    <View style={styles.card} accessibilityRole="radiogroup">
      <Text style={styles.hint}>
        Bara för testbyggen, t.ex. vid filminspelning. Alla moduler som använder positionen får den valda platsen (±10 m).
      </Text>
      {OPTIONS.map((o, i) => {
        const on = selected === o.id;
        return (
          <Pressable
            key={o.id ?? 'av'}
            onPress={() => choose(o.id)}
            style={({ pressed }) => [styles.row, i > 0 && styles.divider, pressed && styles.pressed]}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.id ? `Demoposition ${o.label}` : 'Demoposition av'}
          >
            <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.dot} />}</View>
            <Text style={styles.label}>{o.label}</Text>
          </Pressable>
        );
      })}
      <Text style={styles.now}>{current ? `Demoposition: ${current.label}` : 'Demoposition av – telefonens riktiga position används.'}</Text>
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
