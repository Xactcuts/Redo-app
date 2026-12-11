import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { callHelpline } from '../components/HelplineList';
import PrepChecklist from '../components/PrepChecklist';
import RequireTier from '../components/RequireTier';
import { FEATURE_TIER } from '../access/tiers';
import { HELP_SOMEONE, ICE_GEAR, ICE_INTRO, ICE_LINK, ICE_RULES, ICE_THICKNESS, IF_YOU_FALL, WEAK_SPOTS } from '../data/iceSafety';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Ice Safety'>;
type Tab = 'ice' | 'gear' | 'fall' | 'help';

/** Prefixet finns i LOCAL_PREFIXES, så att checklistan följer med vid export och radering. */
export const ICE_PREFIX = 'iceSafety:';

const TABS: [Tab, string][] = [
  ['ice', 'Isen'],
  ['gear', 'Utrustning'],
  ['fall', 'Om du går igenom'],
  ['help', 'Hjälpa någon'],
];

/**
 * Isvett (Fas 3 #20). Isen och Utrustning kräver Premium. Om du går igenom och Hjälpa någon är alltid
 * gratis – livräddande råd låses aldrig (samma mönster som Larma i Fjällsäkerhet).
 */
export default function IceSafetyScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'ice');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Pressable
        onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
        style={({ pressed }) => [styles.call, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring 112 – någon har gått igenom isen"
      >
        <Text style={styles.callText}>Någon har gått igenom isen – ring 112</Text>
      </Pressable>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll} contentContainerStyle={styles.tabs} accessibilityRole="tablist">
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
      </ScrollView>

      {tab === 'ice' && (
        <RequireTier tier={FEATURE_TIER.iceSafety} feature="isvett: isens tjocklek, svaga punkter och utrustning">
          <View style={styles.card}>
            <Text style={styles.cardText}>{ICE_INTRO}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Grundreglerna</Text>
            {ICE_RULES.map((t, i) => (
              <View key={t} style={styles.step}>
                <Text style={styles.stepNo}>{i + 1}</Text>
                <Text style={styles.stepText}>{t}</Text>
              </View>
            ))}
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{ICE_THICKNESS.title}</Text>
            <Text style={styles.bodyText}>{ICE_THICKNESS.text}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Isens svaga punkter</Text>
            {WEAK_SPOTS.map((t) => (
              <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
            ))}
          </View>
        </RequireTier>
      )}

      {tab === 'gear' && (
        <RequireTier tier={FEATURE_TIER.iceSafety} feature="packlista för isen">
          <PrepChecklist
            edge="success"
            initiallyOpen
            categories={ICE_GEAR}
            storagePrefix={ICE_PREFIX}
            title="Packa för isen"
            intro="Bocka av det du har med dig. Listan sparas bara på telefonen."
          />
        </RequireTier>
      )}

      {tab === 'fall' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Om du går igenom isen</Text>
          {IF_YOU_FALL.map((s, i) => (
            <View key={s.title} style={styles.step}>
              <Text style={styles.stepNo}>{i + 1}</Text>
              <View style={styles.flex}>
                <Text style={styles.stepTitle}>{s.title}</Text>
                <Text style={styles.cardText}>{s.text}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {tab === 'help' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Om någon annan går igenom</Text>
          {HELP_SOMEONE.map((t, i) => (
            <View key={t} style={styles.step}>
              <Text style={styles.stepNo}>{i + 1}</Text>
              <Text style={styles.stepText}>{t}</Text>
            </View>
          ))}
        </View>
      )}

      {(tab === 'fall' || tab === 'help') && (
        <Pressable
          onPress={() => navigation.navigate('First Aid', { tab: 'body' })}
          style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.emoji}>🥶</Text>
          <View style={styles.flex}>
            <Text style={styles.itemTitle}>Nedkylning</Text>
            <Text style={styles.meta}>Första hjälpen – så värmer du någon som frusit</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      )}

      <Pressable onPress={() => Linking.openURL(ICE_LINK.url)} accessibilityRole="link" style={styles.source}>
        <Text style={styles.footer}>{`Råden bygger på Svenska Livräddningssällskapet och 1177. Läs mer: ${ICE_LINK.title} ↗`}</Text>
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
    call: { backgroundColor: colors.danger, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: spacing.md, alignItems: 'center', marginBottom: spacing.md },
    callText: { color: colors.onDanger, fontWeight: '800', fontSize: 16, textAlign: 'center' },
    tabsScroll: { flexGrow: 0, marginBottom: spacing.md },
    tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4 },
    tab: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, alignItems: 'center' },
    tabOn: { backgroundColor: colors.surface },
    tabText: { color: colors.primary, textAlign: 'center', fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
    tabTextOn: { color: colors.text },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.success },
    cardTitle: { fontSize: 21, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    cardText: { fontSize: 15, color: colors.muted, marginTop: 2, lineHeight: 22 },
    bodyText: { fontSize: 15, color: colors.text, marginTop: 6, lineHeight: 22 },
    step: { flexDirection: 'row', marginTop: spacing.md },
    stepNo: { fontFamily: fonts.display, fontSize: 26, color: colors.text, width: 32 },
    stepTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
    stepText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 4 },
    bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
    row: { flexDirection: 'row', alignItems: 'center' },
    emoji: { fontSize: 24, width: 40 },
    itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
    meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    source: { marginTop: spacing.md },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 18 },
  });
