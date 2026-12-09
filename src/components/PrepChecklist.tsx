import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../auth/AuthContext';
import { allItemIds, type PrepCategory } from '../data/checklist';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = {
  categories: PrepCategory[];
  /** Prefix i AsyncStorage, t.ex. "homePrep:". Måste finnas i LOCAL_PREFIXES så att det kan rensas. */
  storagePrefix: string;
  title: string;
  intro: string;
  /** Visas mellan översikten och kategorierna, t.ex. en räknare. */
  children?: React.ReactNode;
  /** Färg på översiktskortets toppkant (skarp stil, REDO_TEMA.md avsnitt 3), t.ex. accent för beredskap. */
  edge?: 'accent' | 'success' | 'dangerLine' | 'info';
  /** Kategorierna är öppna från början – bra när det bara finns en. */
  initiallyOpen?: boolean;
};

/** Checklista som sparas bara på telefonen – fungerar även utan konto. */
export default function PrepChecklist({ categories, storagePrefix, title, intro, children, edge, initiallyOpen }: Props) {
  const styles = useStyles(makeStyles);
  const { user } = useAuth();
  const key = `${storagePrefix}${user?.uid ?? 'guest'}`;
  const ids = allItemIds(categories);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const loaded = useRef(false);

  useEffect(() => {
    loaded.current = false;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (raw) setChecked(new Set((JSON.parse(raw) as string[]).filter((id) => ids.includes(id))));
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      if (loaded.current) AsyncStorage.setItem(key, JSON.stringify([...next])).catch(() => {});
      return next;
    });
  };

  const reset = () => {
    setChecked(new Set());
    AsyncStorage.removeItem(key).catch(() => {});
  };

  const done = checked.size;
  const total = ids.length;

  return (
    <>
      <View style={[styles.card, edge && styles[edge]]}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardText}>{intro}</Text>
        <View style={styles.progressTrack} accessibilityLabel={`${done} av ${total} klara`}>
          <View style={[styles.progressFill, { width: `${total ? (done / total) * 100 : 0}%` }]} />
        </View>
        <Text style={styles.progressText}>{`${done} av ${total} klara`}</Text>
        <Text style={styles.small}>Det du bockar av sparas bara på telefonen.</Text>
      </View>

      {children}

      {categories.map((c) => (
        <Category key={c.id} category={c} checked={checked} onToggle={toggle} initiallyOpen={initiallyOpen} />
      ))}

      {done > 0 && (
        <Pressable onPress={reset} style={styles.reset} accessibilityRole="button">
          <Text style={styles.resetText}>Nollställ checklistan</Text>
        </Pressable>
      )}
    </>
  );
}

function Category({ category: c, checked, onToggle, initiallyOpen }: { category: PrepCategory; checked: Set<string>; onToggle: (id: string) => void; initiallyOpen?: boolean }) {
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState(!!initiallyOpen);
  const n = c.items.filter((i) => checked.has(i.id)).length;
  const complete = n === c.items.length;
  return (
    <View style={[styles.card, complete && styles.cardDone]}>
      <Pressable onPress={() => setOpen(!open)} style={styles.row} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <Text style={styles.emoji}>{c.emoji}</Text>
        <View style={styles.flex}>
          <Text style={styles.cardTitle}>{c.title}</Text>
          <Text style={[styles.meta, complete && styles.metaDone]}>{complete ? '✓ Klart' : `${n} av ${c.items.length}`}</Text>
        </View>
        <Text style={styles.chevron}>{open ? '−' : '+'}</Text>
      </Pressable>
      {open && (
        <>
          <Text style={styles.cardText}>{c.why}</Text>
          {c.items.map((i) => {
            const on = checked.has(i.id);
            return (
              <Pressable
                key={i.id}
                onPress={() => onToggle(i.id)}
                style={styles.check}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={i.label}
              >
                <View style={[styles.box, on && styles.boxOn]}>{on && <Text style={styles.boxTick}>✓</Text>}</View>
                <Text style={[styles.checkText, on && styles.checkTextOn]}>{i.label}</Text>
              </Pressable>
            );
          })}
          {c.tips?.map((t) => (
            <Text key={t} style={styles.tip}>{`💡 ${t}`}</Text>
          ))}
        </>
      )}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  cardDone: { borderColor: colors.success },
  row: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 24, width: 40 },
  cardTitle: { fontSize: 19, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3, color: colors.text },
  accent: { borderTopWidth: 4, borderTopColor: colors.accent },
  success: { borderTopWidth: 4, borderTopColor: colors.success },
  dangerLine: { borderTopWidth: 4, borderTopColor: colors.dangerLine },
  info: { borderTopWidth: 4, borderTopColor: colors.info },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 21 },
  meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  metaDone: { color: colors.success },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  small: { fontSize: 12, color: colors.muted, marginTop: spacing.sm },
  progressTrack: { height: 10, borderRadius: 5, backgroundColor: colors.primarySoft, marginTop: spacing.md, overflow: 'hidden' },
  progressFill: { height: 10, backgroundColor: colors.successBg },
  progressText: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 6 },
  check: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 10 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md, marginTop: 1 },
  boxOn: { backgroundColor: colors.successBg, borderColor: colors.success },
  boxTick: { color: colors.onSuccess, fontWeight: '900', fontSize: 14 },
  checkText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22 },
  checkTextOn: { color: colors.muted, textDecorationLine: 'line-through' },
  tip: { fontSize: 13, color: colors.muted, lineHeight: 19, marginTop: spacing.sm },
  reset: { alignSelf: 'center', padding: spacing.sm },
  resetText: { color: colors.muted },
});
