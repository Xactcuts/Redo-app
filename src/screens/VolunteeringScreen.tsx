import React, { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { useAuth } from '../auth/AuthContext';
import { loadSkills, saveSkills } from '../data/volunteerSkills';
import { CATEGORIES, DISCLAIMER, INTRO, SKILLS, suggestOrgs, type OrgCategory, type Skill, type VolunteerOrg } from '../data/volunteering';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Volunteering'>;

/** Kategorierna i visningsordning – en förvald kategori (från Fjällsäkerhet eller Sjöräddning) först. */
export function orderedCategories(first?: OrgCategory) {
  if (!first) return CATEGORIES;
  return [...CATEGORIES].sort((a, b) => Number(b.id === first) - Number(a.id === first));
}

/** Förslagen grupperade per kategori. Inom en kategori behålls ordningen från suggestOrgs (flest träffar först). */
export function groupOrgs(selected: Skill[], first?: OrgCategory) {
  const orgs = suggestOrgs(selected);
  return orderedCategories(first)
    .map((c) => ({ category: c, orgs: orgs.filter((o) => o.category === c.id) }))
    .filter((g) => g.orgs.length > 0);
}

/**
 * Hitta din roll (REDO_PLAN.md modul 30) – gratis. Endast länkar ut: ingen anmälan eller inloggning
 * hos organisationerna i appen, inga logotyper och inga påståenden om samarbete.
 */
export default function VolunteeringScreen({ route }: Props) {
  const styles = useStyles(makeStyles);
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [selected, setSelected] = useState<Skill[]>([]);
  const first = route.params?.category;

  useEffect(() => {
    let alive = true;
    loadSkills(uid).then((s) => alive && setSelected(s));
    return () => {
      alive = false;
    };
  }, [uid]);

  const update = (next: Skill[]) => {
    setSelected(next);
    saveSkills(uid, next).catch(() => {});
  };
  const toggle = (id: Skill) => update(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);

  const groups = groupOrgs(selected, first);
  const count = groups.reduce((n, g) => n + g.orgs.length, 0);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Text style={styles.intro}>{INTRO}</Text>

      <Text style={styles.section}>Vad kan du bidra med?</Text>
      <View style={styles.chips}>
        {SKILLS.map((s) => {
          const on = selected.includes(s.id);
          return (
            <Pressable
              key={s.id}
              onPress={() => toggle(s.id)}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={s.label}
            >
              <Text style={styles.chipEmoji}>{s.emoji}</Text>
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{s.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.countRow}>
        <Text style={styles.count}>
          {selected.length === 0 ? `Alla ${count} organisationer` : `${count} organisationer passar dig`}
        </Text>
        {selected.length > 0 && (
          <Pressable onPress={() => update([])} style={({ pressed }) => [styles.clear, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={styles.clearText}>Rensa val</Text>
          </Pressable>
        )}
      </View>

      {groups.map((g) => (
        <View key={g.category.id}>
          <Text style={styles.groupTitle}>{g.category.title}</Text>
          <Text style={styles.groupText}>{g.category.text}</Text>
          {g.orgs.map((o) => (
            <OrgCard key={o.id} org={o} />
          ))}
        </View>
      ))}

      <Text style={styles.footer}>{DISCLAIMER}</Text>
    </ScrollView>
  );
}

function OrgCard({ org }: { org: VolunteerOrg }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.card}>
      {(org.ffo || !!org.minAge) && (
        <View style={styles.badges}>
          {org.ffo && <Text style={styles.badge}>Frivillig försvarsorganisation</Text>}
          {org.minAge ? <Text style={styles.badge}>{`Från ${org.minAge} år`}</Text> : null}
        </View>
      )}
      <Text style={styles.cardTitle}>{org.name}</Text>
      {org.short ? <Text style={styles.short}>{org.short}</Text> : null}
      <Text style={styles.cardText}>{org.text}</Text>
      <Text style={styles.label}>Så kommer du igång</Text>
      <Text style={styles.cardText}>{org.howToStart}</Text>
      {org.url ? (
        <Pressable
          onPress={() => Linking.openURL(org.url!)}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel={`Till webbplatsen för ${org.name}`}
        >
          <Text style={styles.buttonText}>Till organisationens webbplats ↗</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    intro: { fontSize: 16, color: colors.text, lineHeight: 23 },
    section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.lg, marginBottom: spacing.sm, fontFamily: fonts.label },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
    chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipEmoji: { fontSize: 16, marginRight: 6 },
    chipText: { color: colors.text, fontWeight: '600', fontSize: 14 },
    chipTextOn: { color: colors.onPrimary },
    countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md },
    count: { fontSize: 14, color: colors.muted },
    clear: { paddingVertical: 4, paddingLeft: spacing.md },
    clearText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
    groupTitle: { fontSize: 24, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: spacing.lg },
    groupText: { fontSize: 14, color: colors.muted, lineHeight: 20, marginTop: 2, marginBottom: spacing.md },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
    badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
    badge: { fontFamily: fonts.label, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6, color: colors.text, backgroundColor: colors.accentSoft, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2, overflow: 'hidden' },
    cardTitle: { fontSize: 20, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    short: { fontFamily: fonts.label, fontSize: 12, color: colors.muted, marginTop: 2 },
    cardText: { fontSize: 15, color: colors.text, marginTop: 6, lineHeight: 22 },
    label: { fontFamily: fonts.label, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, color: colors.muted, marginTop: spacing.md },
    button: { marginTop: spacing.md, alignSelf: 'flex-start', backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 14 },
    buttonText: { color: colors.onPrimary, fontWeight: '700', fontSize: 15 },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  });
