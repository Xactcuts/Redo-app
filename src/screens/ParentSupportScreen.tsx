import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { FEATURE_TIER } from '../access/tiers';
import { useAuth } from '../auth/AuthContext';
import HelplineList, { callHelpline } from '../components/HelplineList';
import RequireTier from '../components/RequireTier';
import {
  ASK_HOW,
  deletePrep,
  DIVORCE_HELP,
  EMPTY_PREP,
  GRIEF_AGES,
  GRIEF_HELP,
  loadPrep,
  PARENT_LINES,
  PARENT_SOURCES,
  PREP_FIELDS,
  savePrep,
  SEEK_HELP_SIGNS,
  TALK_AGES,
  TALK_BASICS,
  TALK_NEWS,
  WORRY_FOR_CHILD,
  WORRY_SIGNS,
  type ConversationPrep,
} from '../data/childSupportGuides';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Parent Support'>;
type Tab = 'talk' | 'grief' | 'parent';

const TABS: [Tab, string][] = [
  ['talk', 'Prata om kris'],
  ['grief', 'Sorg och skilsmässa'],
  ['parent', 'Föräldraläge'],
];

/** Barn i kris – för vuxna. Alltid gratis (ALWAYS_FREE); bara Förbered samtalet kräver Premium. */
export default function ParentSupportScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'talk');

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, styles.hero]}>
          <Text style={styles.heroTitle}>För dig som är vuxen</Text>
          <Text style={styles.heroText}>
            Barn klarar svåra saker bättre när en trygg vuxen finns där. Du behöver inte ha alla svar – det viktigaste är att du lyssnar.
          </Text>
          <Pressable
            onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
            style={({ pressed }) => [styles.danger, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Ring 112 – om ett barn är i akut fara"
          >
            <Text style={styles.dangerText}>Är ett barn i akut fara? Ring 112</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tabsScroll}
          contentContainerStyle={styles.tabs}
          accessibilityRole="tablist"
        >
          {TABS.map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              style={[styles.tab, tab === key && styles.tabOn]}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === key }}
            >
              <Text style={[styles.tabText, tab === key && styles.tabTextOn]}>{label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {tab === 'talk' && <Talk />}
        {tab === 'grief' && <Grief />}
        {tab === 'parent' && <ParentMode />}

        <Pressable
          onPress={() => navigation.navigate('Child Support')}
          style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.linkEmoji}>🧸</Text>
          <View style={styles.flex}>
            <Text style={styles.linkTitle}>Stöd för barn och unga</Text>
            <Text style={styles.meta}>Visa barnet: BRIS, chatt, trygg på nätet och en egen trygghetsplan</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>

        <Text style={styles.section}>Läs mer</Text>
        {PARENT_SOURCES.map((l) => (
          <Pressable
            key={l.url}
            onPress={() => Linking.openURL(l.url)}
            style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
            accessibilityRole="link"
            accessibilityLabel={`Öppna ${l.title}`}
          >
            <View style={styles.flex}>
              <Text style={styles.linkTitle}>{l.title}</Text>
              <Text style={styles.meta}>{l.source}</Text>
            </View>
            <Text style={styles.chevron}>↗</Text>
          </Pressable>
        ))}
        <Text style={styles.footer}>Råden bygger på 1177, Rädda Barnen, Krisinformation.se, Polisen, BRIS och Mind. Kontrollerade december 2026.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Bullets({ items }: { items: string[] }) {
  const styles = useStyles(makeStyles);
  return (
    <>
      {items.map((t) => (
        <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
      ))}
    </>
  );
}

function Talk() {
  const styles = useStyles(makeStyles);
  const [age, setAge] = useState(0);
  return (
    <>
      <Text style={styles.intro}>Om kris, krig och oroande nyheter. Barn märker när något händer – det är bättre att de får prata med dig än att vara ensamma med det.</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Så kan du prata</Text>
        <Bullets items={TALK_BASICS} />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Efter barnets ålder</Text>
        <View style={styles.chips}>
          {TALK_AGES.map((a, i) => (
            <Pressable
              key={a.age}
              onPress={() => setAge(i)}
              style={[styles.chip, age === i && styles.chipOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: age === i }}
            >
              <Text style={[styles.chipText, age === i && styles.chipTextOn]}>{a.age}</Text>
            </Pressable>
          ))}
        </View>
        <Bullets items={TALK_AGES[age].points} />
        <Text style={styles.small}>Barnets mognad betyder mer än åldern. Välj det som passar ditt barn.</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📺 Nyheter och sociala medier</Text>
        <Bullets items={TALK_NEWS} />
      </View>
    </>
  );
}

function Grief() {
  const styles = useStyles(makeStyles);
  return (
    <>
      <Text style={styles.intro}>När någon dör, eller när föräldrar separerar. Barn reagerar olika – och ofta på andra sätt än vuxna.</Text>
      <Text style={styles.section}>Sorg</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Hur barn kan reagera</Text>
        {GRIEF_AGES.map((g) => (
          <View key={g.age} style={styles.ageBlock}>
            <Text style={styles.ageTitle}>{g.age}</Text>
            <Text style={styles.ageText}>{g.text}</Text>
          </View>
        ))}
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Det här hjälper</Text>
        <Bullets items={GRIEF_HELP} />
      </View>
      <Text style={styles.section}>Skilsmässa och separation</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Det här hjälper barnet</Text>
        <Bullets items={DIVORCE_HELP} />
      </View>
      <View style={[styles.card, styles.warn]}>
        <Text style={styles.cardTitle}>Sök hjälp om</Text>
        <Bullets items={SEEK_HELP_SIGNS} />
        <Text style={styles.small}>Ring 1177 för råd, eller kontakta barnets vårdcentral eller elevhälsan i skolan.</Text>
      </View>
    </>
  );
}

function ParentMode() {
  const styles = useStyles(makeStyles);
  return (
    <>
      <Text style={styles.intro}>Är du orolig för ett barn – ditt eget eller någon annans? Du behöver inte vara säker för att agera.</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tecken på att ett barn inte mår bra</Text>
        <Bullets items={WORRY_SIGNS} />
        <Text style={styles.small}>Ett tecken behöver inte betyda att något är fel. Men flera, eller en tydlig förändring, är värt att fråga om.</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Så kan du fråga</Text>
        <Bullets items={ASK_HOW} />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Prata med någon om din oro</Text>
        <HelplineList lines={PARENT_LINES} tone="calm" />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Om du tror att ett barn far illa</Text>
        <Bullets items={WORRY_FOR_CHILD} />
      </View>
      <RequireTier tier={FEATURE_TIER.parentPrep} feature="förbered samtalet">
        <PrepEditor />
      </RequireTier>
    </>
  );
}

function PrepEditor() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [prep, setPrep] = useState<ConversationPrep>(EMPTY_PREP);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadPrep(uid).then((p) => alive && setPrep(p));
    return () => {
      alive = false;
    };
  }, [uid]);

  const save = async () => {
    try {
      await savePrep(uid, prep);
      setMsg('Sparat på telefonen.');
    } catch {
      setMsg('Det gick inte att spara. Försök igen.');
    }
  };
  const clear = async () => {
    await deletePrep(uid).catch(() => {});
    setPrep(EMPTY_PREP);
    setMsg('Anteckningarna är raderade.');
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>📝 Förbered samtalet</Text>
      <Text style={styles.cardText}>Skriv ner det du vill ta upp. Det sparas bara på den här telefonen.</Text>
      {PREP_FIELDS.map((f) => (
        <View key={f.key} style={styles.field}>
          <Text style={styles.fieldTitle}>{f.title}</Text>
          <Text style={styles.fieldHint}>{f.hint}</Text>
          <TextInput
            style={styles.input}
            value={prep[f.key]}
            onChangeText={(v) => {
              setPrep((p) => ({ ...p, [f.key]: v }));
              setMsg(null);
            }}
            multiline
            placeholderTextColor={colors.muted}
            accessibilityLabel={f.title}
          />
        </View>
      ))}
      <View style={styles.row}>
        <Pressable onPress={clear} style={({ pressed }) => [styles.button, styles.buttonSoft, styles.flex, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonSoftText}>Radera</Text>
        </Pressable>
        <View style={styles.gap} />
        <Pressable onPress={save} style={({ pressed }) => [styles.button, styles.flex, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonText}>Spara</Text>
        </Pressable>
      </View>
      {msg && <Text style={styles.note}>{msg}</Text>}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  hero: { backgroundColor: colors.primarySoft },
  heroTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
  heroText: { fontSize: 16, color: colors.text, marginTop: 6, lineHeight: 23 },
  danger: { marginTop: spacing.md, backgroundColor: colors.danger, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center' },
  dangerText: { color: colors.onDanger, fontSize: 16, fontWeight: '800' },
  warn: { backgroundColor: colors.accentSoft },
  tabsScroll: { flexGrow: 0, marginBottom: spacing.md },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4 },
  tab: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, fontWeight: '600', fontSize: 14 },
  tabTextOn: { color: colors.text, fontWeight: '700' },
  intro: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
  cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.headingSoft },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 21 },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 8 },
  small: { fontSize: 13, color: colors.muted, marginTop: spacing.md, lineHeight: 19 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md, marginBottom: 4 },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '600' },
  chipTextOn: { color: colors.onPrimary },
  ageBlock: { marginTop: spacing.md },
  ageTitle: { fontSize: 15, fontWeight: '700', color: colors.primary },
  ageText: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 2 },
  section: { fontSize: 17, color: colors.muted, marginTop: spacing.lg, marginBottom: spacing.sm, fontFamily: fonts.headingSoft },
  row: { flexDirection: 'row', alignItems: 'center' },
  linkEmoji: { fontSize: 24, marginRight: spacing.md },
  linkTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  field: { marginTop: spacing.md },
  fieldTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  fieldHint: { fontSize: 13, color: colors.muted, marginTop: 2, lineHeight: 18 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginTop: 6, minHeight: 80, textAlignVertical: 'top', color: colors.text, fontSize: 15, backgroundColor: colors.background },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.md },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '800' },
  buttonSoft: { backgroundColor: colors.primarySoft },
  buttonSoftText: { color: colors.primary, fontSize: 16, fontWeight: '800' },
  gap: { width: spacing.sm },
  note: { fontSize: 14, color: colors.success, backgroundColor: colors.successSoft, borderRadius: radius.sm, padding: 10, marginTop: spacing.md, textAlign: 'center', fontWeight: '600' },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
});
