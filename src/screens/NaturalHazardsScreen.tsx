import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { callHelpline } from '../components/HelplineList';
import { HAZARD_LINKS, HAZARDS, PHASE_LABEL, type Phase } from '../data/naturalHazards';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Natural Hazards'>;
const PHASES: Phase[] = ['before', 'during', 'after'];

/** Väder och natur – alltid gratis (ALWAYS_FREE). */
export default function NaturalHazardsScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const [hazardId, setHazardId] = useState(route.params?.hazard ?? HAZARDS[0].id);
  const [phase, setPhase] = useState<Phase>('before');
  const hazard = HAZARDS.find((h) => h.id === hazardId) ?? HAZARDS[0];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <View style={styles.infoBar}>
        <Pressable
          onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
          style={({ pressed }) => [styles.infoButton, styles.infoDanger, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ring 112 vid fara för liv"
        >
          <Text style={styles.infoDangerText}>Fara för liv: 112</Text>
        </Pressable>
        <Pressable
          onPress={() => callHelpline({ title: '113 13', text: '', tel: '11313' })}
          style={({ pressed }) => [styles.infoButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ring 113 13 för information"
        >
          <Text style={styles.infoText}>Information: 113 13</Text>
        </Pressable>
      </View>

      <View style={styles.hazards} accessibilityRole="radiogroup">
        {HAZARDS.map((h) => {
          const on = h.id === hazard.id;
          return (
            <Pressable
              key={h.id}
              onPress={() => {
                setHazardId(h.id);
                setPhase('before');
              }}
              style={[styles.hazard, on && styles.hazardOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={h.title}
            >
              <Text style={styles.hazardEmoji}>{h.emoji}</Text>
              <Text style={[styles.hazardText, on && styles.hazardTextOn]}>{h.title}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{`${hazard.emoji}  ${hazard.title}`}</Text>
        <Text style={styles.cardText}>{hazard.intro}</Text>
      </View>

      <View style={styles.tabs} accessibilityRole="tablist">
        {PHASES.map((p) => (
          <Pressable
            key={p}
            onPress={() => setPhase(p)}
            style={[styles.tab, phase === p && styles.tabOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: phase === p }}
          >
            <Text style={[styles.tabText, phase === p && styles.tabTextOn]}>{hazard.phaseLabels?.[p] ?? PHASE_LABEL[p]}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.card}>
        {hazard[phase].map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
        {hazard.firstAid && (
          <Pressable
            onPress={() => navigation.navigate('First Aid', { tab: 'body' })}
            style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.linkText}>{`Första hjälpen: ${hazard.firstAid} ›`}</Text>
          </Pressable>
        )}
        {hazard.call1177 && (
          <Pressable
            onPress={() => callHelpline({ title: '1177', text: '', tel: '1177' })}
            style={({ pressed }) => [styles.callButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Ring 1177 för sjukvårdsrådgivning"
          >
            <Text style={styles.infoText}>Råd om vård: 1177</Text>
          </Pressable>
        )}
      </View>

      <Pressable
        onPress={() => navigation.navigate('Home Preparedness', { tab: 'power' })}
        style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.emoji}>⚡</Text>
        <View style={styles.flex}>
          <Text style={styles.itemTitle}>Strömavbrott timme för timme</Text>
          <Text style={styles.meta}>Vanligt efter storm och snöoväder</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      <Text style={styles.section}>Varningar och mer information</Text>
      {[...(hazard.links ?? []), ...HAZARD_LINKS].map((l) => (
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
      <Text style={styles.footer}>Råden kommer från Krisinformation.se, MCF, SMHI, Folkhälsomyndigheten och 1177. Kontrollerade december 2026.</Text>
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  infoBar: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  infoButton: { flex: 1, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center', backgroundColor: colors.primarySoft },
  infoDanger: { backgroundColor: colors.danger },
  infoText: { color: colors.primary, fontWeight: '800' },
  infoDangerText: { color: colors.onDanger, fontWeight: '800' },
  hazards: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.md },
  hazard: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  hazardOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  hazardEmoji: { fontSize: 18, marginRight: 6 },
  hazardText: { color: colors.text, fontWeight: '600' },
  hazardTextOn: { color: colors.onPrimary },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
  cardTitle: { fontSize: 21, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardText: { fontSize: 15, color: colors.muted, marginTop: 6, lineHeight: 22 },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
  tabTextOn: { color: colors.text },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
  linkRow: { marginTop: spacing.md, paddingVertical: 4 },
  callButton: { marginTop: spacing.md, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center', backgroundColor: colors.primarySoft },
  linkText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 24, width: 40 },
  itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.label },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
});
