import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { callHelpline } from '../components/HelplineList';
import {
  AIR_RAID,
  NO_SHELTER,
  SHELTER_BAG,
  SHELTER_FACTS,
  SHELTER_INFO_URL,
  SHELTER_INTRO,
  SHELTER_MAP_URL,
  SHELTER_NOT_ALLOWED,
  STAY_INSIDE,
  VMA_INFO_URL,
} from '../data/shelter';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

/** Skyddsrum och stanna inne (REDO_PLAN.md modul 44) – alltid gratis. Text i src/data/shelter.ts (GRANSKA). */
type Props = StackScreenProps<RootStackParamList, 'Shelter'>;

export default function ShelterScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <View style={styles.infoBar}>
        <Pressable
          onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
          style={({ pressed }) => [styles.infoButton, styles.infoDanger, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ring 112 vid akut fara"
        >
          <Text style={styles.infoDangerText}>Akut fara: 112</Text>
        </Pressable>
        <Pressable
          onPress={() => callHelpline({ title: '113 13', text: '', tel: '11313' })}
          style={({ pressed }) => [styles.infoButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ring 113 13 för information vid kris"
        >
          <Text style={styles.infoText}>Information: 113 13</Text>
        </Pressable>
      </View>

      <Text style={styles.intro}>{SHELTER_INTRO}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>VMA – gå inomhus</Text>
        <Text style={styles.cardTitle}>Stanna inne</Text>
        {STAY_INSIDE.map((t, i) => (
          <View key={t} style={styles.step}>
            <Text style={styles.stepNo}>{String(i + 1)}</Text>
            <Text style={styles.stepText}>{t}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Flyglarm</Text>
        <Text style={styles.cardTitle}>Sök skydd direkt</Text>
        {AIR_RAID.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Skyddsrum</Text>
        {SHELTER_FACTS.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
        <Pressable
          onPress={() => Linking.openURL(SHELTER_MAP_URL)}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel="Hitta närmaste skyddsrum på MCF:s karta"
        >
          <Text style={styles.buttonText}>Hitta närmaste skyddsrum ↗</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ta med till skyddsrummet</Text>
        {SHELTER_BAG.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
        <Text style={styles.subhead}>Får inte tas med</Text>
        {SHELTER_NOT_ALLOWED.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Om inget skyddsrum finns</Text>
        {NO_SHELTER.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
      </View>

      <Pressable
        onPress={() => navigation.navigate('Warning Signals')}
        style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={[styles.itemTitle, styles.flex]}>📢 Så låter varningssignalerna ›</Text>
      </Pressable>

      <Text style={styles.section}>Läs mer hos myndigheterna</Text>
      {[
        { title: 'Bra att veta om skyddsrum', url: SHELTER_INFO_URL },
        { title: 'Viktigt meddelande till allmänheten (VMA)', url: VMA_INFO_URL },
      ].map((l) => (
        <Pressable
          key={l.url}
          onPress={() => Linking.openURL(l.url)}
          style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel={`Öppna ${l.title}`}
        >
          <Text style={[styles.itemTitle, styles.flex]}>{l.title}</Text>
          <Text style={styles.chevron}>↗</Text>
        </Pressable>
      ))}

      <Text style={styles.footer}>Råden kommer från Myndigheten för civilt försvar och Krisinformation.se. Kontrollerade december 2026.</Text>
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
    intro: { fontSize: 16, color: colors.text, lineHeight: 23, marginBottom: spacing.md },
    section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.label },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
    label: { fontFamily: fonts.label, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, color: colors.muted, marginBottom: 2 },
    cardTitle: { fontSize: 21, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    step: { flexDirection: 'row', marginTop: spacing.md },
    stepNo: { fontFamily: fonts.display, fontSize: 26, color: colors.text, width: 32 },
    stepText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 4 },
    bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
    subhead: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: spacing.md },
    button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.md },
    buttonText: { color: colors.onPrimary, fontSize: 15, fontWeight: '700' },
    row: { flexDirection: 'row', alignItems: 'center' },
    itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  });
