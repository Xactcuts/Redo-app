import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import type { RootStackParamList } from '../navigation/types';
import {
  PLANNED_WARNING,
  TECHNICAL_WATER_WARNING,
  TYPE_HINT,
  TYPE_LABEL,
  WATER_SITES,
  drinkLabel,
  findKommun,
  hasCoords,
  isTechnicalWater,
  siteQuery,
  waterDirectionsUrl,
} from '../data/waterCrisis';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Water Site'>;

/** En vattenplats med all information och knappen Navigera hit. Alltid gratis. */
export default function WaterSiteScreen({ route }: Props) {
  const styles = useStyles(makeStyles);
  const site = WATER_SITES.find((s) => s.id === route.params?.id);

  if (!site) {
    return (
      <View style={[styles.screen, styles.scroll]}>
        <Text style={styles.text}>Platsen finns inte längre i appen. Gå tillbaka och välj en annan.</Text>
      </View>
    );
  }

  const kommun = findKommun(site.kommun);
  const facts: [string, string][] = [
    ['Typ', `${TYPE_LABEL[site.typ]} – ${TYPE_HINT[site.typ]}`],
    ['Dricksvatten', drinkLabel(site.dricksvatten)],
    ['Kostnad', site.kostnad],
    ['Adress', [site.adress, site.ort].filter(Boolean).join(', ')],
    ['Kommun', site.kommun],
    ['Trygghetspunkt', site.trygghetspunkt || site.typ === 'trygghetspunkt' ? 'ja' : 'nej'],
    ['Kontrollerad', site.kontrollerad],
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Text style={styles.type}>{TYPE_LABEL[site.typ]}</Text>
      <Text style={styles.title} accessibilityRole="header">
        {site.namn}
      </Text>

      {site.typ === 'nodvattenstation' && (
        <View style={styles.planned} accessibilityRole="alert">
          <Text style={styles.plannedText}>{PLANNED_WARNING}</Text>
        </View>
      )}
      {isTechnicalWater(site) && (
        <View style={styles.technical} accessibilityRole="alert">
          <Text style={styles.technicalText}>{TECHNICAL_WATER_WARNING}</Text>
        </View>
      )}

      <Pressable
        onPress={() => Linking.openURL(waterDirectionsUrl(site))}
        style={({ pressed }) => [styles.navigate, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`Navigera hit, vägbeskrivning till ${site.namn} i kartappen`}
      >
        <Text style={styles.navigateText}>🧭 Navigera hit</Text>
      </Pressable>
      {!hasCoords(site) && <Text style={styles.hint}>{`Kartappen söker på "${siteQuery(site)}". Kontrollera att den hittar rätt plats.`}</Text>}

      <View style={styles.card}>
        {facts.map(([label, value]) => (
          <View key={label} style={styles.fact} accessible accessibilityLabel={`${label}: ${value}`}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}
        {!!site.anmarkning && (
          <View style={styles.fact} accessible accessibilityLabel={`Anmärkning: ${site.anmarkning}`}>
            <Text style={styles.label}>Anmärkning</Text>
            <Text style={styles.value}>{site.anmarkning}</Text>
          </View>
        )}
      </View>

      <Pressable onPress={() => Linking.openURL(site.kallaUrl)} style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]} accessibilityRole="link">
        <Text style={styles.linkText}>Källa: kommunens uppgifter</Text>
        <Text style={styles.chevron}>↗</Text>
      </Pressable>
      {kommun?.webbplats && (
        <Pressable
          onPress={() => Linking.openURL(kommun.webbplats as string)}
          style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
          accessibilityRole="link"
        >
          <Text style={styles.linkText}>{`${kommun.namn} kommuns webbplats`}</Text>
          <Text style={styles.chevron}>↗</Text>
        </Pressable>
      )}

      <Text style={styles.footer}>Kommunen kan ändra eller stänga platser. Följ alltid kommunens och krisinformation.se:s besked.</Text>
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    text: { fontSize: 16, color: colors.text, lineHeight: 23 },
    type: { fontFamily: fonts.label, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1, color: colors.muted },
    title: { fontSize: 28, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3, marginTop: 2, marginBottom: spacing.md },
    planned: { backgroundColor: colors.accent, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
    plannedText: { color: colors.onAccent, fontSize: 16, lineHeight: 23, fontWeight: '700' },
    // Undantag från regeln att rött bara används för SOS och larm: varningen för tekniskt vatten (beslut 2026-12-09).
    technical: { backgroundColor: colors.dangerSoft, borderWidth: 2, borderColor: colors.dangerLine, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
    technicalText: { color: colors.dangerText, fontSize: 17, lineHeight: 24, fontWeight: '800' },
    navigate: { minHeight: 56, backgroundColor: colors.primary, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
    navigateText: { color: colors.onPrimary, fontSize: 18, fontWeight: '800' },
    hint: { fontSize: 14, color: colors.muted, marginTop: spacing.sm, lineHeight: 20 },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginTop: spacing.lg, borderTopWidth: 4, borderTopColor: colors.accent },
    fact: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    label: { fontFamily: fonts.label, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8, color: colors.muted },
    value: { fontSize: 16, color: colors.text, marginTop: 2, lineHeight: 23 },
    linkRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border, marginTop: spacing.sm },
    linkText: { flex: 1, color: colors.primary, fontWeight: '700', fontSize: 15 },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.lg, lineHeight: 18 },
  });
