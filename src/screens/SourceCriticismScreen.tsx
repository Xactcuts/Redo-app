import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { CHECK_BEFORE_SHARE, SIGNS, TRUSTED } from '../data/sourceCriticism';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

/** Källkritik och desinformation (REDO_PLAN.md modul 37) – gratis. Text i src/data/sourceCriticism.ts (GRANSKA). */
type Props = StackScreenProps<RootStackParamList, 'Source Criticism'>;

export default function SourceCriticismScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Text style={styles.intro}>
        I en kris sprids både rykten och medveten desinformation. Ta några sekunder innan du delar något – det kan göra skillnad.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Kolla innan du delar</Text>
        {CHECK_BEFORE_SHARE.map((t, i) => (
          <View key={t} style={styles.step}>
            <Text style={styles.stepNo}>{i + 1}</Text>
            <Text style={styles.stepText}>{t}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Varningstecken</Text>
        {SIGNS.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
      </View>

      <Pressable
        onPress={() => navigation.navigate('Scams')}
        style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={[styles.itemTitle, styles.flex]}>Bedrägerier och bluff ›</Text>
      </Pressable>

      <Text style={styles.section}>Pålitliga källor</Text>
      {TRUSTED.map((l) => (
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

      <Text style={styles.footer}>Råden bygger på Myndigheten för psykologiskt försvar och Krisinformation.se.</Text>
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
    cardTitle: { fontSize: 21, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    step: { flexDirection: 'row', marginTop: spacing.md },
    stepNo: { fontFamily: fonts.display, fontSize: 26, color: colors.text, width: 32 },
    stepText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 4 },
    bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
    row: { flexDirection: 'row', alignItems: 'center' },
    itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  });
