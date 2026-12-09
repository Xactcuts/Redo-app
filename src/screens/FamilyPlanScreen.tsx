import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { useAuth } from '../auth/AuthContext';
import {
  EMPTY_PLAN,
  isEmpty,
  loadPlan,
  MAX_CHILDREN,
  MAX_CONTACTS,
  planToText,
  savePlan,
  TEXT_FIELDS,
  TIPS,
  type FamilyChild,
  type FamilyPlan,
} from '../data/familyPlan';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Family Plan'>;

/** Familjens krisplan – gratis, sparas bara på telefonen och kan delas som text. */
export default function FamilyPlanScreen(_props: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [plan, setPlan] = useState<FamilyPlan>(EMPTY_PLAN);
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadPlan(uid).then((p) => {
      if (!alive) return;
      setPlan(p);
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [uid]);

  const set = <K extends keyof FamilyPlan>(k: K, v: FamilyPlan[K]) => {
    setPlan((p) => ({ ...p, [k]: v }));
    setMsg(null);
  };
  const setChild = (i: number, k: keyof FamilyChild, v: string) => set('children', plan.children.map((c, j) => (j === i ? { ...c, [k]: v } : c)));
  const setContact = (i: number, k: 'name' | 'phone', v: string) => set('contacts', plan.contacts.map((c, j) => (j === i ? { ...c, [k]: v } : c)));

  const save = async () => {
    try {
      await savePlan(uid, plan);
      setMsg('Planen är sparad på telefonen.');
    } catch {
      setMsg('Det gick inte att spara. Försök igen.');
    }
  };

  const share = () => Share.share({ title: 'Familjens krisplan', message: planToText(plan) }).catch(() => {});

  if (!loaded) return <View style={styles.screen} />;

  const input = (value: string, onChange: (v: string) => void, placeholder: string, label: string, phone = false) => (
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      keyboardType={phone ? 'phone-pad' : 'default'}
      accessibilityLabel={label}
    />
  );

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, styles.hero]}>
          <Text style={styles.heroTitle}>👨‍👩‍👧 Familjens krisplan</Text>
          <Text style={styles.heroText}>
            Om ni inte når varandra – vid ett strömavbrott, en olycka eller ett krig – ska alla veta vart de ska ta vägen och vem som gör vad.
          </Text>
        </View>

        {TEXT_FIELDS.slice(0, 2).map((f) => (
          <View key={f.key} style={styles.card}>
            <Text style={styles.cardTitle}>{f.title}</Text>
            <Text style={styles.hint}>{f.hint}</Text>
            {input(plan[f.key], (v) => set(f.key, v), f.placeholder, f.title)}
          </View>
        ))}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🎒 Barnen – vem hämtar vem?</Text>
          <Text style={styles.hint}>Skriv var barnet är på dagarna, vem som hämtar och vem som hämtar om den personen inte kan.</Text>
          {plan.children.map((c, i) => (
            <View key={i} style={styles.group}>
              {input(c.name, (v) => setChild(i, 'name', v), 'Barnets namn', `Barn ${i + 1}, namn`)}
              {input(c.place, (v) => setChild(i, 'place', v), 'Skola, förskola eller fritids', `Barn ${i + 1}, plats`)}
              {input(c.pickup, (v) => setChild(i, 'pickup', v), 'Hämtas av', `Barn ${i + 1}, hämtas av`)}
              {input(c.backup, (v) => setChild(i, 'backup', v), 'Om den personen inte kan', `Barn ${i + 1}, reserv`)}
              <Pressable onPress={() => set('children', plan.children.filter((_, j) => j !== i))} style={styles.removeLink} accessibilityRole="button">
                <Text style={styles.removeText}>Ta bort</Text>
              </Pressable>
            </View>
          ))}
          {plan.children.length < MAX_CHILDREN && (
            <Pressable
              onPress={() => set('children', [...plan.children, { name: '', place: '', pickup: '', backup: '' }])}
              style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryText}>+ Lägg till barn</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>📞 Viktiga telefonnummer</Text>
          <Text style={styles.hint}>Familj, släkt, grannar och någon som bor på en annan ort – ibland når man den lättare.</Text>
          {plan.contacts.map((c, i) => (
            <View key={i} style={styles.group}>
              {input(c.name, (v) => setContact(i, 'name', v), 'Namn', `Kontakt ${i + 1}, namn`)}
              {input(c.phone, (v) => setContact(i, 'phone', v), 'Telefonnummer', `Kontakt ${i + 1}, telefon`, true)}
              <Pressable onPress={() => set('contacts', plan.contacts.filter((_, j) => j !== i))} style={styles.removeLink} accessibilityRole="button">
                <Text style={styles.removeText}>Ta bort</Text>
              </Pressable>
            </View>
          ))}
          {plan.contacts.length < MAX_CONTACTS && (
            <Pressable
              onPress={() => set('contacts', [...plan.contacts, { name: '', phone: '' }])}
              style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryText}>+ Lägg till nummer</Text>
            </Pressable>
          )}
        </View>

        {TEXT_FIELDS.slice(2).map((f) => (
          <View key={f.key} style={styles.card}>
            <Text style={styles.cardTitle}>{f.title}</Text>
            <Text style={styles.hint}>{f.hint}</Text>
            {input(plan[f.key], (v) => set(f.key, v), f.placeholder, f.title)}
          </View>
        ))}

        <Pressable onPress={save} style={({ pressed }) => [styles.primary, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.primaryText}>Spara planen</Text>
        </Pressable>
        {!isEmpty(plan) && (
          <Pressable onPress={share} style={({ pressed }) => [styles.secondary, styles.center, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={styles.secondaryText}>Dela planen med familjen</Text>
          </Pressable>
        )}
        {msg && <Text style={styles.notice}>{msg}</Text>}

        <Text style={styles.section}>Tips</Text>
        <View style={styles.card}>
          {TIPS.map((t) => (
            <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
          ))}
        </View>
        <Text style={styles.footer}>Råden kommer från MCF och Krisinformation.se. Planen sparas bara på den här telefonen.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
  hero: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  heroTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
  heroText: { fontSize: 15, color: colors.text, marginTop: 8, lineHeight: 22 },
  cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  hint: { fontSize: 14, color: colors.muted, marginTop: 4, marginBottom: spacing.sm, lineHeight: 20 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: colors.text, backgroundColor: colors.background, marginBottom: 6 },
  group: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm, marginTop: spacing.sm },
  removeLink: { alignSelf: 'flex-end', padding: 4 },
  removeText: { color: colors.dangerText, fontWeight: '600' },
  primary: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginBottom: spacing.md },
  primaryText: { color: colors.onPrimary, fontWeight: '700', fontSize: 16 },
  secondary: { alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.primary, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 16, marginTop: spacing.sm },
  secondaryText: { color: colors.primary, fontWeight: '700' },
  center: { alignSelf: 'center', marginBottom: spacing.md },
  notice: { fontSize: 14, color: colors.success, backgroundColor: colors.successSoft, borderRadius: radius.sm, padding: 12, marginBottom: spacing.md },
  section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.label },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
});
