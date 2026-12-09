import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { callHelpline } from '../components/HelplineList';
import { BEFORE_YOU_GO, CHILD_CARDS, CHILD_FOR_ADULTS, CHILD_INTRO, IF_LOST, LOST_LINKS, SOMEONE_MISSING, STOP_STEPS } from '../data/lost';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Lost'>;
type Tab = 'adult' | 'child';

const TABS: [Tab, string][] = [
  ['adult', 'Vuxen'],
  ['child', 'Barn'],
];

/** Gå vilse (Fas 3 #22) – alltid gratis. Barnläget har stora kort att läsa tillsammans före turen. */
export default function LostScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'adult');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Pressable
        onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
        style={({ pressed }) => [styles.call, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring 112 – du eller någon annan har gått vilse"
      >
        <Text style={styles.callText}>Vilse eller någon saknas – ring 112</Text>
      </Pressable>

      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map(([key, label]) => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            style={[styles.tab, tab === key && styles.tabOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === key }}
          >
            <Text style={[styles.tabText, tab === key && styles.tabTextOn]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'child' && (
        <>
          <Text style={styles.childIntro}>{CHILD_INTRO}</Text>
          {CHILD_CARDS.map((c) => (
            <View key={c.title} style={styles.childCard} accessible accessibilityLabel={`${c.title}. ${c.text}`}>
              <Text style={styles.childEmoji}>{c.emoji}</Text>
              <View style={styles.flex}>
                <Text style={styles.childTitle}>{c.title}</Text>
                <Text style={styles.childText}>{c.text}</Text>
              </View>
            </View>
          ))}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Till dig som vuxen</Text>
            {CHILD_FOR_ADULTS.map((t) => (
              <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
            ))}
          </View>
        </>
      )}

      {tab === 'adult' && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Stanna – STOP</Text>
            {STOP_STEPS.map((s) => (
              <View key={s.title} style={styles.step}>
                <Text style={styles.stepNo}>{s.emoji}</Text>
                <View style={styles.flex}>
                  <Text style={styles.stepTitle}>{s.title}</Text>
                  <Text style={styles.stepText}>{s.text}</Text>
                </View>
              </View>
            ))}
          </View>
          <Section title="Om du har gått vilse" items={IF_LOST} />
          <Section title="Om någon annan är försvunnen" items={SOMEONE_MISSING} />
          <Section title="Innan du går ut" items={BEFORE_YOU_GO} />
          <Pressable
            onPress={() => navigation.navigate('Mountain Safety')}
            style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.emoji}>🏔️</Text>
            <View style={styles.flex}>
              <Text style={styles.itemTitle}>Fjällsäkerhet</Text>
              <Text style={styles.meta}>Larma fjällräddningen och visa din position</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </>
      )}

      <Text style={styles.section}>Läs mer</Text>
      {LOST_LINKS.map((l) => (
        <Pressable
          key={l.url}
          onPress={() => Linking.openURL(l.url)}
          style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel={`Öppna ${l.title}`}
        >
          <View style={styles.flex}>
            <Text style={styles.itemTitle}>{l.title}</Text>
            <Text style={styles.meta}>{l.source}</Text>
          </View>
          <Text style={styles.chevron}>↗</Text>
        </Pressable>
      ))}
      <Text style={styles.footer}>Råden bygger på Polisen, Skogen i Skolan och Friluftsfrämjandet. Kontrollerade december 2026.</Text>
    </ScrollView>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {items.map((t) => (
        <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
      ))}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    call: { backgroundColor: colors.danger, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: spacing.md, alignItems: 'center', marginBottom: spacing.md },
    callText: { color: colors.onDanger, fontWeight: '800', fontSize: 16, textAlign: 'center' },
    tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
    tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
    tabOn: { backgroundColor: colors.surface },
    tabText: { color: colors.primary, fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
    tabTextOn: { color: colors.text },
    childIntro: { fontSize: 20, color: colors.text, fontWeight: '700', marginBottom: spacing.md },
    childCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderLeftWidth: 6, borderLeftColor: colors.success },
    childEmoji: { fontSize: 52, width: 72 },
    childTitle: { fontSize: 24, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase' },
    childText: { fontSize: 18, color: colors.text, lineHeight: 26, marginTop: 4 },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.success },
    cardTitle: { fontSize: 21, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    step: { flexDirection: 'row', marginTop: spacing.md },
    stepNo: { fontFamily: fonts.display, fontSize: 26, color: colors.text, width: 32 },
    stepTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
    stepText: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 2 },
    bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
    section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.label },
    row: { flexDirection: 'row', alignItems: 'center' },
    emoji: { fontSize: 24, width: 40 },
    itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
    meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  });
