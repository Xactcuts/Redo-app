import React, { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { loadDvHidden, saveDvHidden } from '../data/domesticViolence';
import { type Colors, radius, spacing } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

/** Diskret läge för Våld i nära relationer (modul 40). Verktyget nås alltid från Krisstöd och säkerhetsplan. */
export default function DvHiddenSwitch() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let alive = true;
    loadDvHidden().then((h) => alive && setHidden(h));
    return () => {
      alive = false;
    };
  }, []);

  const change = (v: boolean) => {
    setHidden(v);
    saveDvHidden(v).catch(() => {});
  };

  return (
    <View style={[styles.card, styles.row]}>
      <View style={styles.flex}>
        <Text style={styles.label}>Dölj Våld i nära relationer från startsidan</Text>
        <Text style={styles.hint}>
          Verktyget finns ändå kvar under Krisstöd och säkerhetsplan. I sökningen visas det bara om du skriver till exempel våld eller misshandel.
        </Text>
      </View>
      <Switch value={hidden} onValueChange={change} accessibilityLabel="Dölj Våld i nära relationer från startsidan" trackColor={{ true: colors.primary, false: colors.border }} />
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    label: { fontSize: 16, fontWeight: '700', color: colors.text },
    hint: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
  });
