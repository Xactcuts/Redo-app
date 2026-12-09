import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { callHelpline } from '../components/HelplineList';
import { ACCIDENT_STEPS, ROAD_LINKS, WILDLIFE_FACTS, WILDLIFE_STEPS } from '../data/roadSafety';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Road Safety'>;
type Tab = 'accident' | 'wildlife';

const TABS: [Tab, string][] = [
  ['accident', 'Trafikolycka'],
  ['wildlife', 'Viltolycka'],
];

/** På vägen – alltid gratis (ALWAYS_FREE). */
export default function RoadSafetyScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'accident');
  // Stanna – Varna – Larma – Rädda: färger från temat, rött bara för larmet.
  const badge = [
    { bg: colors.info, fg: colors.onInfo },
    { bg: colors.accent, fg: colors.onAccent },
    { bg: colors.danger, fg: colors.onDanger },
    { bg: colors.successBg, fg: colors.onSuccess },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Pressable
        onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
        style={({ pressed }) => [styles.urgent, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring 112 vid olycka"
      >
        <Text style={styles.urgentText}>Olycka? Ring 112</Text>
        <Text style={styles.urgentSub}>Gäller även viltolyckor</Text>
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

      {tab === 'accident' && (
        <>
          {ACCIDENT_STEPS.map((s, i) => (
            <View key={s.title} style={styles.card}>
              <View style={[styles.badge, { backgroundColor: badge[i].bg }]}>
                <Text style={[styles.badgeText, { color: badge[i].fg }]}>{`${i + 1}. ${s.title.toUpperCase()}`}</Text>
              </View>
              <Text style={styles.stepText}>{s.text}</Text>
              {s.points.map((t) => (
                <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
              ))}
            </View>
          ))}
          <View style={styles.row2}>
            <Pressable onPress={() => navigation.navigate('CPR')} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]} accessibilityRole="button">
              <Text style={styles.secondaryText}>❤️ HLR</Text>
            </Pressable>
            <Pressable onPress={() => navigation.navigate('First Aid', { tab: 'body' })} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]} accessibilityRole="button">
              <Text style={styles.secondaryText}>⛑️ Första hjälpen</Text>
            </Pressable>
          </View>
          <Text style={styles.small}>Har du själv varit inblandad i en olycka är du skyldig att stanna kvar och hjälpa skadade så gott du kan.</Text>
        </>
      )}

      {tab === 'wildlife' && (
        <>
          {WILDLIFE_STEPS.map((s, i) => (
            <View key={s.title} style={styles.card}>
              <View style={styles.headRow}>
                <View style={styles.stepNo}>
                  <Text style={styles.stepNoText}>{String(i + 1)}</Text>
                </View>
                <Text style={[styles.cardTitle, styles.flex]}>{s.title}</Text>
              </View>
              <Text style={styles.stepText}>{s.text}</Text>
            </View>
          ))}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Bra att veta</Text>
            {WILDLIFE_FACTS.map((t) => (
              <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
            ))}
          </View>
        </>
      )}

      <Text style={styles.section}>Läs mer</Text>
      {ROAD_LINKS.map((l) => (
        <Pressable
          key={l.url}
          onPress={() => Linking.openURL(l.url)}
          style={({ pressed }) => [styles.card, styles.headRow, pressed && styles.pressed]}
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
      <Text style={styles.footer}>Råden kommer från Trafikverket, Polisen, NTF och Nationella Viltolycksrådet. Kontrollerade december 2026.</Text>
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  urgent: { backgroundColor: colors.danger, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', marginBottom: spacing.md },
  urgentText: { color: colors.onDanger, fontSize: 18, fontWeight: '800' },
  urgentSub: { color: colors.onDanger, fontSize: 13, marginTop: 2 },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
  tabTextOn: { color: colors.text },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, marginBottom: 6 },
  badgeText: { fontWeight: '900', letterSpacing: 1, fontSize: 13 },
  headRow: { flexDirection: 'row', alignItems: 'center' },
  stepNo: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  stepNoText: { color: colors.onPrimary, fontWeight: '800' },
  cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  stepText: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6, fontWeight: '600' },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
  row2: { flexDirection: 'row', gap: 8, marginBottom: spacing.sm },
  secondary: { borderWidth: 1, borderColor: colors.primary, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 16 },
  secondaryText: { color: colors.primary, fontWeight: '700' },
  small: { fontSize: 13, color: colors.muted, marginTop: spacing.sm, lineHeight: 19 },
  section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.lg, marginBottom: spacing.sm, fontFamily: fonts.label },
  linkTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
});
