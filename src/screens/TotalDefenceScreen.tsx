import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { AM_I_PLACED, DUTY_TYPES, LINKS, TOTAL_DEFENCE_INTRO } from '../data/totalDefence';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Total Defence'>;

export const NOT_LEGAL_ADVICE = 'Det här är allmän information, inte juridisk rådgivning. Det som gäller för just dig får du veta av Plikt- och prövningsverket.';

/** Totalförsvarsplikt och krigsplacering (REDO_PLAN.md modul 36) – gratis. Text i src/data/totalDefence.ts (GRANSKA). */
export default function TotalDefenceScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Text style={styles.intro}>{TOTAL_DEFENCE_INTRO}</Text>

      <Text style={styles.section}>Tre sorters plikt</Text>
      {DUTY_TYPES.map((d) => (
        <View key={d.title} style={styles.card}>
          <Text style={styles.cardTitle}>{d.title}</Text>
          <Text style={styles.cardText}>{d.text}</Text>
        </View>
      ))}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Är jag krigsplacerad?</Text>
        {AM_I_PLACED.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
      </View>

      <Pressable
        onPress={() => navigation.navigate('Volunteering', { category: 'defence' })}
        style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.emoji}>🤝</Text>
        <View style={styles.flex}>
          <Text style={styles.itemTitle}>Vill du göra mer?</Text>
          <Text style={styles.meta}>Frivilliga försvarsorganisationer – hitta din roll</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      <Text style={styles.section}>Läs mer hos myndigheterna</Text>
      {LINKS.map((l) => (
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

      <Text style={styles.footer}>{NOT_LEGAL_ADVICE}</Text>
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    intro: { fontSize: 16, color: colors.text, lineHeight: 23 },
    section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.lg, marginBottom: spacing.sm, fontFamily: fonts.label },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
    cardTitle: { fontSize: 21, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    cardText: { fontSize: 15, color: colors.muted, marginTop: 4, lineHeight: 22 },
    bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
    row: { flexDirection: 'row', alignItems: 'center' },
    emoji: { fontSize: 24, width: 40 },
    itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
    meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  });
