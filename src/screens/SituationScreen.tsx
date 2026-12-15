import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { LockedLinkHint } from '../components/RequireTier';
import type { RootStackParamList } from '../navigation/types';
import { AIR_NOTE, SITUATION_DISCLAIMER, SITUATION_GROUPS, type SituationLink } from '../data/situation';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

/**
 * Lägesbild (REDO_PLAN.md modul 31) – alltid gratis. Endast länkar ut med Linking.openURL:
 * ingen webbvy och ingen inbäddning, eftersom tjänsterna har egna villkor. Officiella källor först.
 */
type Props = StackScreenProps<RootStackParamList, 'Situation'>;

export default function SituationScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  // Officiella grupper först, oavsett ordningen i datafilen.
  const groups = [...SITUATION_GROUPS].sort(
    (a, b) => Number(b.links.every((l) => l.official)) - Number(a.links.every((l) => l.official)),
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Text style={styles.intro}>Följ själv vad som händer just nu. Börja alltid med myndigheternas information.</Text>

      {groups.map((g) => (
        <View key={g.id}>
          <Text style={styles.section}>{g.title}</Text>
          {g.links.map((l) => (
            <LinkCard key={l.id} link={l} />
          ))}
          {g.id === 'air' && (
            <View style={styles.note} accessibilityRole="text">
              <Text style={styles.noteTitle}>Tänk på</Text>
              <Text style={styles.noteText}>{AIR_NOTE}</Text>
            </View>
          )}
        </View>
      ))}

      <Pressable
        onPress={() => navigation.navigate('Source Criticism')}
        style={({ pressed }) => [styles.worry, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.worryText}>Innan du delar – kolla källan ›</Text>
        <LockedLinkHint route="Source Criticism" />
      </Pressable>
      <Pressable
        onPress={() => navigation.navigate('Mental Health', { topic: 'worldWorry' })}
        style={({ pressed }) => [styles.worry, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.worryText}>Känns det här oroande? Läs om oro för omvärlden ›</Text>
      </Pressable>

      <Text style={styles.footer}>{SITUATION_DISCLAIMER}</Text>
    </ScrollView>
  );
}

function LinkCard({ link }: { link: SituationLink }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      onPress={() => Linking.openURL(link.url)}
      style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
      accessibilityRole="link"
      accessibilityLabel={`Öppna ${link.title}${link.official ? ', officiell källa' : ''}`}
    >
      <View style={styles.flex}>
        {link.official && <Text style={styles.badge}>Officiell</Text>}
        <Text style={styles.cardTitle}>{link.title}</Text>
        <Text style={styles.cardText}>{link.text}</Text>
      </View>
      <Text style={styles.chevron}>↗</Text>
    </Pressable>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    intro: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.sm },
    section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.md, marginBottom: spacing.sm, fontFamily: fonts.label },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
    row: { flexDirection: 'row', alignItems: 'center' },
    badge: { alignSelf: 'flex-start', fontFamily: fonts.label, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8, color: colors.text, backgroundColor: colors.successSoft, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2, marginBottom: 6, overflow: 'hidden' },
    cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    cardText: { fontSize: 15, color: colors.muted, marginTop: 4, lineHeight: 22 },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    note: { borderWidth: 2, borderColor: colors.accent, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, backgroundColor: colors.surface },
    noteTitle: { fontFamily: fonts.label, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, color: colors.text, marginBottom: 4 },
    noteText: { fontSize: 15, color: colors.text, lineHeight: 22 },
    worry: { paddingVertical: spacing.sm, marginTop: spacing.sm },
    worryText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  });
