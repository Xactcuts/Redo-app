import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { FEATURE_TIER } from '../access/tiers';
import { callHelpline } from '../components/HelplineList';
import RequireTier from '../components/RequireTier';
import PrepChecklist from '../components/PrepChecklist';
import {
  ACCIDENT,
  BEFORE_TRIP,
  CATEGORIES,
  EV_SECTIONS,
  STOP_STEPS,
  STORAGE_PREFIX,
  STUCK_ADVICE,
  STUCK_INTRO,
  TYRE_RULES,
  WINTER_LINKS,
} from '../data/winterCar';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Winter Car'>;
type Tab = 'kit' | 'event' | 'before' | 'ev';

const TABS: [Tab, string][] = [
  ['kit', 'Packa bilen'],
  ['event', 'Om något händer'],
  ['before', 'Innan du åker'],
  ['ev', 'Elbil'],
];

// Varna – Lämna – Larma: bakgrund och textfärg från temat (rött bara för larmet).
const stepColors = (c: Colors) => [
  { bg: c.accent, fg: c.onAccent },
  { bg: c.info, fg: c.onInfo },
  { bg: c.danger, fg: c.onDanger },
];

export default function WinterCarScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const steps = stepColors(colors);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'kit');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Pressable
        onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
        style={({ pressed }) => [styles.urgent, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring 112 vid olycka eller fara för liv"
      >
        <Text style={styles.urgentText}>Olycka eller fara för liv? Ring 112</Text>
      </Pressable>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabs}
        accessibilityRole="tablist"
      >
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

      {tab === 'kit' && (
        <PrepChecklist
          edge="accent"
          categories={CATEGORIES}
          storagePrefix={STORAGE_PREFIX}
          title="Bra att ha i bilen på vintern"
          intro="Vädret kan slå om snabbt, även på korta sträckor. Med rätt saker i bilen klarar du dig om du får stopp, kör fast eller blir stående länge – och kan hjälpa andra."
        />
      )}

      {tab === 'event' && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Om du får stopp på vägen</Text>
            {STOP_STEPS.map((s, i) => (
              <View key={s.title} style={styles.stopStep}>
                <View style={[styles.stopBadge, { backgroundColor: steps[i].bg }]}>
                  <Text style={[styles.stopBadgeText, { color: steps[i].fg }]}>{s.title.toUpperCase()}</Text>
                </View>
                <Text style={styles.stepText}>{s.text}</Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>🕒 Om du blir stående länge</Text>
            <Text style={styles.cardText}>{STUCK_INTRO}</Text>
            {STUCK_ADVICE.map((t, i) => (
              <Text key={t} style={[styles.bullet, i === 0 && styles.bulletStrong]}>{`•  ${t}`}</Text>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>🚑 Vid en olycka</Text>
            {ACCIDENT.map((t) => (
              <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
            ))}
            <Pressable
              onPress={() => navigation.navigate('Road Safety')}
              style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.linkText}>Steg för steg vid trafik- och viltolycka ›</Text>
            </Pressable>
          </View>
        </>
      )}

      {tab === 'before' && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Innan du ger dig iväg</Text>
            {BEFORE_TRIP.map((t) => (
              <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
            ))}
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🛞 Regler om vinterdäck</Text>
            {TYRE_RULES.map((t) => (
              <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
            ))}
            <Text style={styles.small}>Gäller personbilar och lätta lastbilar. Tunga fordon har andra regler.</Text>
          </View>
        </>
      )}

      {tab === 'ev' && (
        <RequireTier tier={FEATURE_TIER.winterCarEv} feature="råd om elbil i kyla">
          <ElectricCar />
        </RequireTier>
      )}

      <Text style={styles.section}>Läs mer</Text>
      {WINTER_LINKS.map((l) => (
        <Pressable
          key={l.url}
          onPress={() => Linking.openURL(l.url)}
          style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel={`Öppna ${l.title}`}
        >
          <View style={styles.flex}>
            <Text style={styles.linkTitle}>{l.title}</Text>
            <Text style={styles.meta}>{l.source}</Text>
          </View>
          <Text style={styles.chevron}>↗</Text>
        </Pressable>
      ))}
      <Text style={styles.footer}>Råden kommer från Trafikverket och Transportstyrelsen. Kontrollerade november 2026.</Text>
    </ScrollView>
  );
}

/** Elbil i kyla – fällbara avsnitt. Rådet om att bli stående med elbil finns gratis under "Om något händer". */
function ElectricCar() {
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState<string | null>(EV_SECTIONS[0].id);
  return (
    <>
      <Text style={styles.intro}>Elbilar fungerar bra på vintern, men kylan påverkar batteriet. Så får du ut mest av bilen – och klarar dig om något händer.</Text>
      {EV_SECTIONS.map((sec) => {
        const isOpen = open === sec.id;
        return (
          <View key={sec.id} style={styles.card}>
            <Pressable
              onPress={() => setOpen(isOpen ? null : sec.id)}
              style={styles.row}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
            >
              <Text style={styles.evEmoji}>{sec.emoji}</Text>
              <Text style={[styles.cardTitle, styles.flex]}>{sec.title}</Text>
              <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
            </Pressable>
            {isOpen && sec.points.map((t) => <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>)}
          </View>
        );
      })}
      <Text style={styles.small}>Bilmodeller skiljer sig mycket åt. Följ alltid instruktionsboken för din bil.</Text>
    </>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  urgent: { backgroundColor: colors.danger, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', marginBottom: spacing.md },
  urgentText: { color: colors.onDanger, fontSize: 16, fontWeight: '800' },
  tabsScroll: { flexGrow: 0, marginBottom: spacing.md },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4 },
  tab: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, textAlign: 'center', fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
  tabTextOn: { color: colors.text },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
  row: { flexDirection: 'row', alignItems: 'center' },
  cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 21 },
  stopStep: { marginTop: spacing.md },
  stopBadge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, marginBottom: 6 },
  stopBadgeText: { fontWeight: '900', letterSpacing: 1, fontSize: 13 },
  stepText: { fontSize: 15, color: colors.text, lineHeight: 22 },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
  bulletStrong: { fontWeight: '700' },
  small: { fontSize: 12, color: colors.muted, marginTop: spacing.sm },
  intro: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
  evEmoji: { fontSize: 22, marginRight: spacing.md },
  section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.lg, marginBottom: spacing.sm, fontFamily: fonts.label },
  linkTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  linkRow: { marginTop: spacing.md, paddingVertical: 4 },
  linkText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
});
