import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { useAuth } from '../auth/AuthContext';
import HelplineList from '../components/HelplineList';
import {
  deleteDvPlan,
  DV_CHILDREN,
  DV_FEELINGS,
  DV_HELP,
  DV_INTRO,
  DV_LINES,
  DV_PLAN_FIELDS,
  DV_SIGNS,
  EMPTY_DV_PLAN,
  loadDvPlan,
  PLAN_PRIVACY,
  saveDvPlan,
  type DvPlan,
  type DvPlanKey,
} from '../data/domesticViolence';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Domestic Violence'>;
type Tab = 'signs' | 'plan' | 'help' | 'children';

const TABS: [Tab, string][] = [
  ['signs', 'Tecken'],
  ['plan', 'Säkerhetsplan'],
  ['help', 'Hjälp'],
  ['children', 'Barn'],
];

/**
 * Våld i nära relationer (modul 40) – alltid gratis och utan inloggning.
 * "Lämna snabbt" byter direkt till startsidan och tar bort skärmen ur historiken.
 */
export default function DomesticViolenceScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'signs');
  const [plan, setPlan] = useState<DvPlan>(EMPTY_DV_PLAN);

  useEffect(() => {
    let alive = true;
    loadDvPlan(uid).then((p) => alive && setPlan(p));
    return () => {
      alive = false;
    };
  }, [uid]);

  const leave = () => navigation.reset({ index: 0, routes: [{ name: 'Home' }] });

  const setField = (k: DvPlanKey, v: string) => {
    const next = { ...plan, [k]: v };
    setPlan(next);
    saveDvPlan(uid, next).catch(() => {});
  };

  const erase = () =>
    Alert.alert('Radera planen?', 'Allt du har skrivit tas bort från telefonen.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Radera',
        style: 'destructive',
        onPress: () => {
          setPlan(EMPTY_DV_PLAN);
          deleteDvPlan(uid).catch(() => {});
        },
      },
    ]);

  const hasPlan = DV_PLAN_FIELDS.some((f) => plan[f.key].trim());

  return (
    <View style={styles.screen}>
      <Pressable onPress={leave} style={({ pressed }) => [styles.leave, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Lämna snabbt – gå till startsidan">
        <Text style={styles.leaveText}>✕  Lämna snabbt</Text>
      </Pressable>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.intro}>{DV_INTRO}</Text>

          <View style={styles.tabs} accessibilityRole="tablist">
            {TABS.map(([key, label]) => (
              <Pressable key={key} onPress={() => setTab(key)} style={[styles.tab, tab === key && styles.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: tab === key }}>
                <Text style={[styles.tabText, tab === key && styles.tabTextOn]}>{label}</Text>
              </Pressable>
            ))}
          </View>

          {tab === 'signs' && (
            <>
              {DV_SIGNS.map((s) => (
                <Card key={s.title} title={s.title} items={s.items} />
              ))}
              <Card title="Det du känner är vanligt" items={DV_FEELINGS} />
            </>
          )}

          {tab === 'plan' && (
            <>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Din säkerhetsplan</Text>
                <Text style={styles.hint}>Tänk igenom i lugn och ro vad du gör om det blir farligt. Skriv bara det du vill.</Text>
                <Text style={styles.privacy}>{PLAN_PRIVACY}</Text>
              </View>
              {DV_PLAN_FIELDS.map((f) => (
                <View key={f.key} style={styles.card}>
                  <Text style={styles.label}>{f.title}</Text>
                  <Text style={styles.hint}>{f.hint}</Text>
                  <TextInput
                    style={styles.input}
                    value={plan[f.key]}
                    onChangeText={(v) => setField(f.key, v)}
                    multiline
                    placeholderTextColor={colors.muted}
                    accessibilityLabel={f.title}
                  />
                </View>
              ))}
              {hasPlan && (
                <Pressable onPress={erase} style={({ pressed }) => [styles.erase, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Radera säkerhetsplanen">
                  <Text style={styles.eraseText}>Radera planen</Text>
                </Pressable>
              )}
            </>
          )}

          {tab === 'help' && (
            <>
              <Card title="Så kan du få hjälp" items={DV_HELP} />
              <Text style={styles.section}>Ring eller chatta</Text>
              <HelplineList lines={DV_LINES} tone="calm" />
            </>
          )}

          {tab === 'children' && (
            <>
              <Card title="När barn ser våld" items={DV_CHILDREN} />
              <Pressable onPress={() => navigation.navigate('Child Support')} style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]} accessibilityRole="button">
                <Text style={styles.flexText}>Stöd för barn och unga ›</Text>
              </Pressable>
            </>
          )}

          <Text style={styles.footer}>
            Råden bygger på 1177, Kvinnofridslinjen och Brottsofferjouren. Kontrollerade december 2026. Du kan dölja det här verktyget från startsidan under Inställningar.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function Card({ title, items }: { title: string; items: string[] }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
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
    leave: { backgroundColor: colors.primary, paddingVertical: 14, alignItems: 'center' },
    leaveText: { color: colors.onPrimary, fontWeight: '800', fontSize: 17 },
    intro: { fontSize: 16, color: colors.text, lineHeight: 23, marginBottom: spacing.md },
    tabs: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: colors.primarySoft, borderRadius: radius.lg, padding: 4, marginBottom: spacing.md },
    tab: { flexGrow: 1, paddingVertical: 10, paddingHorizontal: 10, borderRadius: radius.md, alignItems: 'center' },
    tabOn: { backgroundColor: colors.surface },
    tabText: { color: colors.primary, fontSize: 14, fontWeight: '700' },
    tabTextOn: { color: colors.text },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center' },
    cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.headingSoft },
    label: { fontSize: 17, color: colors.text, fontFamily: fonts.headingSoft },
    hint: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
    privacy: { fontSize: 14, color: colors.text, marginTop: spacing.md, lineHeight: 20, fontWeight: '600' },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.text, backgroundColor: colors.background, marginTop: spacing.sm, minHeight: 64, textAlignVertical: 'top' },
    erase: { alignSelf: 'center', paddingVertical: spacing.md },
    eraseText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
    bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
    section: { fontSize: 17, color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.headingSoft },
    flexText: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.primary },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  });
