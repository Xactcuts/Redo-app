import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ACCESS_INTRO, ACCESS_LINKS, ACCESS_SECTIONS, FIRE_BAN_NOTE, FIRE_RULES } from '../data/rightOfAccess';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

/** Allemansrätten och vildmarksvett (Fas 3 #21) – gratis. Text i src/data/rightOfAccess.ts (Naturvårdsverket). */
export default function RightOfAccessScreen() {
  const styles = useStyles(makeStyles);
  const [allowed, notAllowed, ...rest] = ACCESS_SECTIONS;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Text style={styles.intro}>{ACCESS_INTRO}</Text>

      {[allowed, notAllowed].map((s) => (
        <Section key={s.id} emoji={s.emoji} title={s.title} items={s.items} />
      ))}

      <View style={[styles.card, styles.fire]}>
        <Text style={styles.cardTitle}>🔥 Eldning</Text>
        <Text style={styles.note}>{FIRE_BAN_NOTE}</Text>
        {FIRE_RULES.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
      </View>

      {rest.map((s) => (
        <Section key={s.id} emoji={s.emoji} title={s.title} items={s.items} />
      ))}

      <Text style={styles.section}>Kolla innan du går ut</Text>
      {ACCESS_LINKS.map((l) => (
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

      <Text style={styles.footer}>Råden bygger på Naturvårdsverket. Kontrollerade december 2026. Nationalparker och naturreservat kan ha egna regler.</Text>
    </ScrollView>
  );
}

function Section({ emoji, title, items }: { emoji: string; title: string; items: string[] }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{`${emoji} ${title}`}</Text>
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
    intro: { fontSize: 16, color: colors.text, lineHeight: 23, marginBottom: spacing.md },
    section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.label },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.success },
    fire: { borderTopColor: colors.accent },
    cardTitle: { fontSize: 21, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    note: { fontSize: 15, color: colors.text, fontWeight: '700', lineHeight: 22, marginTop: 6 },
    bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
    row: { flexDirection: 'row', alignItems: 'center' },
    itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
    meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  });
