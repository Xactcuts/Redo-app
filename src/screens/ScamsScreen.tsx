import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { callHelpline } from '../components/HelplineList';
import { GOLDEN_RULES, IF_SCAMMED, SCAM_INTRO, SCAM_LINKS, SCAM_TYPES } from '../data/scams';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Scams'>;

/** Bedrägerier (Fas 3 #29) – gratis. Text i src/data/scams.ts (Polisen och bankerna, GRANSKA). */
export default function ScamsScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Text style={styles.intro}>{SCAM_INTRO}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>De gyllene reglerna</Text>
        {GOLDEN_RULES.map((t, i) => (
          <View key={t} style={styles.step}>
            <Text style={styles.stepNo}>{i + 1}</Text>
            <Text style={styles.stepText}>{t}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.section}>Så brukar det gå till</Text>
      {SCAM_TYPES.map((s) => (
        <View key={s.id} style={styles.card}>
          <Text style={styles.cardTitle}>{`${s.emoji} ${s.title}`}</Text>
          <Text style={styles.bodyText}>{s.how}</Text>
          <Text style={styles.label}>Varningstecken</Text>
          {s.signs.map((t) => (
            <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
          ))}
        </View>
      ))}

      <View style={[styles.card, styles.help]}>
        <Text style={styles.cardTitle}>Om du har blivit lurad</Text>
        {IF_SCAMMED.map((t, i) => (
          <View key={t} style={styles.step}>
            <Text style={styles.stepNo}>{i + 1}</Text>
            <Text style={styles.stepText}>{t}</Text>
          </View>
        ))}
        <Pressable
          onPress={() => callHelpline({ title: 'Polisen, 114 14', text: '', tel: '11414' })}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ring Polisen på 114 14 och polisanmäl"
        >
          <Text style={styles.buttonText}>Polisanmäl – ring 114 14</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={() => navigation.navigate('Source Criticism')}
        style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.emoji}>🔎</Text>
        <View style={styles.flex}>
          <Text style={styles.itemTitle}>Källkritik</Text>
          <Text style={styles.meta}>Kolla innan du delar – varningstecken och pålitliga källor</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      <Text style={styles.section}>Läs mer</Text>
      {SCAM_LINKS.map((l) => (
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

      <Text style={styles.footer}>Råden bygger på Polisen och bankernas säkerhetsråd. Kontrollerade december 2026.</Text>
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    intro: { fontSize: 16, color: colors.text, lineHeight: 23, marginBottom: spacing.md },
    section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.label },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
    help: { borderTopColor: colors.primary },
    cardTitle: { fontSize: 21, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    bodyText: { fontSize: 15, color: colors.text, marginTop: 6, lineHeight: 22 },
    label: { fontSize: 12, color: colors.muted, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: spacing.md },
    step: { flexDirection: 'row', marginTop: spacing.md },
    stepNo: { fontFamily: fonts.display, fontSize: 26, color: colors.text, width: 32 },
    stepText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 4 },
    bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
    button: { marginTop: spacing.lg, backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center' },
    buttonText: { color: colors.onPrimary, fontWeight: '800', fontSize: 16 },
    row: { flexDirection: 'row', alignItems: 'center' },
    emoji: { fontSize: 24, width: 40 },
    itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
    meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  });
