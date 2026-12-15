import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { LockedLinkHint } from '../components/RequireTier';
import { callHelpline } from '../components/HelplineList';
import PrepChecklist from '../components/PrepChecklist';
import { prepItems, type PrepCategory } from '../data/checklist';
import { FAMILY_PLAN, FIRE_CHECKLIST, IF_FIRE, SMOKE, STOVE_FIRE } from '../data/homeFire';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Home Fire'>;
type Tab = 'fire' | 'prevent' | 'plan';

/** Prefixet finns i LOCAL_PREFIXES, så att checklistan följer med vid export och radering. */
export const HOME_FIRE_PREFIX = 'homeFire:';

const TABS: { id: Tab; label: string }[] = [
  { id: 'fire', label: 'Om det brinner' },
  { id: 'prevent', label: 'Förebygg' },
  { id: 'plan', label: 'Utrymning' },
];

const CHECKLIST: PrepCategory[] = [
  {
    id: 'fire',
    emoji: '🔥',
    title: 'Det här bör finnas hemma',
    why: 'De flesta bränder i hemmet går att förebygga – och en brandvarnare som fungerar ger dig tid att ta dig ut.',
    items: prepItems('fire', FIRE_CHECKLIST),
  },
];

// Rädda, varna, larma, släck – den första delen före tankstrecket blir rubrik.
const STEPS = IF_FIRE.map((t) => {
  const [title, ...rest] = t.split(' – ');
  return { title, text: rest.join(' – ') };
});

/** Brand i hemmet (REDO_PLAN.md modul 34) – alltid gratis. Text i src/data/homeFire.ts (GRANSKA mot MCF/Brandskyddsföreningen). */
export default function HomeFireScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'fire');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Pressable
        onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
        style={({ pressed }) => [styles.call, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring 112 – det brinner"
      >
        <Text style={styles.callText}>Det brinner – ring 112</Text>
      </Pressable>

      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setTab(t.id)}
            style={[styles.tab, tab === t.id && styles.tabOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t.id }}
          >
            <Text style={[styles.tabText, tab === t.id && styles.tabTextOn]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'fire' && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Rädda – varna – larma – släck</Text>
            {STEPS.map((s, i) => (
              <View key={s.title} style={styles.step}>
                <Text style={styles.stepNo}>{i + 1}</Text>
                <View style={styles.flex}>
                  <Text style={styles.stepTitle}>{s.title}</Text>
                  <Text style={styles.cardText}>{s.text}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Rök</Text>
            {SMOKE.map((t) => (
              <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
            ))}
          </View>

          <View style={[styles.card, styles.stove]}>
            <Text style={styles.cardTitle}>🍳 Brand i stekpanna</Text>
            <Text style={styles.stoveText}>{STOVE_FIRE}</Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('First Aid', { tab: 'body' })}
            style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.emoji}>🩹</Text>
            <View style={styles.flex}>
              <Text style={styles.itemTitle}>Brännskada?</Text>
              <Text style={styles.meta}>Kyl med svalt vatten i 15 minuter – första hjälpen</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </>
      )}

      {tab === 'prevent' && (
        <PrepChecklist
          edge="accent"
          initiallyOpen
          categories={CHECKLIST}
          storagePrefix={HOME_FIRE_PREFIX}
          title="Brandskydd hemma"
          intro="Bocka av det ni har. Listan sparas bara på telefonen."
        />
      )}

      {tab === 'plan' && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Familjens utrymningsplan</Text>
            {FAMILY_PLAN.map((t) => (
              <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
            ))}
          </View>
          <Pressable
            onPress={() => navigation.navigate('Family Plan')}
            style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.emoji}>👨‍👩‍👧</Text>
            <View style={styles.flex}>
              <Text style={styles.itemTitle}>Skriv in återsamlingsplatsen</Text>
              <Text style={styles.meta}>Familjens krisplan</Text>
              <LockedLinkHint route="Family Plan" />
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </>
      )}

      <Pressable onPress={() => Linking.openURL('https://www.brandskyddsforeningen.se')} accessibilityRole="link" style={styles.source}>
        <Text style={styles.footer}>Råden bygger på MCF och Brandskyddsföreningen. Läs mer hos Brandskyddsföreningen ↗</Text>
      </Pressable>
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    call: { backgroundColor: colors.danger, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginBottom: spacing.md },
    callText: { color: colors.onDanger, fontWeight: '800', fontSize: 17 },
    tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
    tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
    tabOn: { backgroundColor: colors.surface },
    tabText: { color: colors.primary, fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
    tabTextOn: { color: colors.text },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
    cardTitle: { fontSize: 21, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    cardText: { fontSize: 15, color: colors.muted, marginTop: 2, lineHeight: 22 },
    step: { flexDirection: 'row', marginTop: spacing.md },
    stepNo: { fontFamily: fonts.display, fontSize: 28, color: colors.text, width: 34 },
    stepTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
    bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
    stove: { backgroundColor: colors.accentSoft },
    stoveText: { fontSize: 16, color: colors.text, lineHeight: 23, marginTop: 6, fontWeight: '600' },
    row: { flexDirection: 'row', alignItems: 'center' },
    emoji: { fontSize: 24, width: 40 },
    itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
    meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    source: { marginTop: spacing.md },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 18 },
  });
