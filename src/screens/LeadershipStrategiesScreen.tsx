import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import type { RootStackParamList } from '../navigation/types';
import { Steps } from './SelfHelpExercisesScreen';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Leadership Strategies'>;
type Tab = 'guides' | 'tools';
type ToolKey = 'matrix' | 'proscons' | 'tenTenTen';

// ---- Guider -----------------------------------------------------------------
const GUIDES = [
  {
    emoji: '🛡️',
    title: 'Psykologisk trygghet',
    body: [
      'Psykologisk trygghet betyder att människor vågar säga vad de tycker, ställa frågor och erkänna misstag utan att vara rädda för att bli förlöjligade eller straffade. Det är en av de viktigaste faktorerna för både välmående och resultat i en grupp.',
      'Gå före själv: säg "jag vet inte" och "jag hade fel" när det stämmer. Tacka den som tar upp problem. Fråga aktivt efter andras åsikter – särskilt de som säger minst.',
      'Reagera på misstag med nyfikenhet i stället för skuld: "Vad kan vi lära oss av det här?"',
    ],
  },
  {
    emoji: '🤝',
    title: 'När en medarbetare verkar må dåligt',
    body: [
      'Tecken kan vara att någon drar sig undan, blir irriterad, gör fler misstag, är ofta sjuk eller jobbar alldeles för mycket.',
      'Ta ett enskilt samtal i lugn miljö. Utgå från det du har sett, utan att diagnostisera: "Jag har märkt att du verkar trött på sistone. Hur har du det?" Lyssna mer än du pratar.',
      'Fråga vad som skulle hjälpa i arbetet – kan något tas bort, skjutas upp eller göras annorlunda? Hänvisa vidare till företagshälsovården, vårdcentralen eller 1177. Du behöver inte vara terapeut, men du kan se till att personen får stöd.',
      'Om du är orolig för att någon kan skada sig själv – fråga rakt ut, ta det på allvar och se till att personen inte är ensam. Vid akut fara: ring 112.',
    ],
  },
  {
    emoji: '🔋',
    title: 'Led dig själv hållbart',
    body: [
      'Ledare påverkar gruppens stressnivå – också genom det egna exemplet. Om du alltid svarar på mejl sent på kvällen tolkas det ofta som en förväntan.',
      'Skydda din återhämtning: planera in pauser, ha tydliga gränser för när du är nåbar och använd verktygen i appens stressdel.',
      'Ha någon att bolla med – en mentor, en kollega i samma roll eller en chefsgrupp. Ensamt ledarskap är tungt ledarskap.',
    ],
  },
  {
    emoji: '🗣️',
    title: 'Ge och ta emot feedback',
    body: [
      'Ge feedback ofta, nära i tid och om beteenden – inte om personen. Beskriv situationen, vad personen gjorde och vilken effekt det fick.',
      'Ge minst lika mycket positiv feedback som korrigerande. Var konkret: "Din sammanfattning på mötet gjorde att alla förstod beslutet" säger mer än "bra jobbat".',
      'Be om feedback på ditt eget ledarskap, och tacka för den även när den är svår att höra.',
    ],
  },
  {
    emoji: '📤',
    title: 'Delegera',
    body: [
      'Att delegera är att ge förtroende och utvecklingsmöjligheter – inte att lasta av sig.',
      'Var tydlig med vad som ska uppnås, varför det är viktigt, vilka ramar som gäller och när ni stämmer av. Lämna "hur" till den som får uppgiften.',
      'Delegera ansvar och befogenheter tillsammans, och var tillgänglig för frågor utan att ta tillbaka uppgiften.',
    ],
  },
];

// ---- Beslutsverktyg ---------------------------------------------------------
export type Quadrant = 'do' | 'plan' | 'delegate' | 'drop';
export const quadrantOf = (important: boolean, urgent: boolean): Quadrant =>
  important ? (urgent ? 'do' : 'plan') : urgent ? 'delegate' : 'drop';

const QUADRANTS: { key: Quadrant; title: string; text: string; style: 'q1' | 'q2' | 'q3' | 'q4' }[] = [
  { key: 'do', title: 'Gör nu', text: 'Viktigt och bråttom', style: 'q1' },
  { key: 'plan', title: 'Planera', text: 'Viktigt men inte bråttom – boka in tid', style: 'q2' },
  { key: 'delegate', title: 'Delegera', text: 'Bråttom men inte viktigt för dig', style: 'q3' },
  { key: 'drop', title: 'Släpp', text: 'Varken viktigt eller bråttom', style: 'q4' },
];

export type Weighted = { text: string; weight: number };
export const sumWeights = (items: Weighted[]) => items.reduce((s, i) => s + i.weight, 0);

const TEN_STEPS = [
  { big: '🤔', title: 'Formulera beslutet', text: 'Skriv eller säg för dig själv: "Jag funderar på att …" Var så konkret du kan.' },
  { big: '⏱️', title: 'Om 10 minuter', text: 'Hur kommer du att känna dig om tio minuter om du väljer det här? Lättad, orolig, stolt?' },
  { big: '📅', title: 'Om 10 månader', text: 'Hur ser situationen ut om tio månader? Vilka konsekvenser har beslutet fått för dig och andra?' },
  { big: '🧭', title: 'Om 10 år', text: 'Hur ser du på beslutet om tio år? Spelar det fortfarande roll – och stämmer det med dina värderingar?' },
  { big: '✅', title: 'Jämför', text: 'Ofta väger den korta obekvämligheten mindre än den långsiktiga vinsten. Vilket val stämmer bäst med den du vill vara?' },
];

const TOOLS: { key: ToolKey; emoji: string; title: string; text: string }[] = [
  { key: 'matrix', emoji: '🧭', title: 'Viktigt eller bråttom?', text: 'Sortera uppgifter och se vad som ska göras först' },
  { key: 'proscons', emoji: '⚖️', title: 'För och emot med vikt', text: 'Väg fördelar mot nackdelar inför ett beslut' },
  { key: 'tenTenTen', emoji: '🔭', title: '10-10-10', text: 'Hur känns beslutet om 10 minuter, månader och år?' },
];

export default function LeadershipStrategiesScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>('guides');
  const [openGuide, setOpenGuide] = useState<number | null>(null);
  const [tool, setTool] = useState<ToolKey | null>(null);

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.tabs} accessibilityRole="tablist">
          {([['guides', 'Guider'], ['tools', 'Beslutsverktyg']] as const).map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => {
                setTab(key);
                setTool(null);
              }}
              style={[styles.tab, tab === key && styles.tabOn]}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === key }}
            >
              <Text style={[styles.tabText, tab === key && styles.tabTextOn]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        {tab === 'guides' ? (
          <>
            <Text style={styles.intro}>
              Hållbart ledarskap handlar om att leda andra så att de mår bra och utvecklas – och om att ta hand om sig
              själv på vägen.
            </Text>
            {GUIDES.map((g, i) => {
              const isOpen = openGuide === i;
              return (
                <View key={g.title} style={styles.card}>
                  <Pressable onPress={() => setOpenGuide(isOpen ? null : i)} style={styles.head} accessibilityRole="button" accessibilityState={{ expanded: isOpen }}>
                    <Text style={styles.emoji}>{g.emoji}</Text>
                    <Text style={[styles.cardTitle, styles.flex]}>{g.title}</Text>
                    <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
                  </Pressable>
                  {isOpen && g.body.map((p) => <Text key={p} style={styles.paragraph}>{p}</Text>)}
                </View>
              );
            })}
            <Pressable
              onPress={() => navigation.navigate('Stress Management')}
              style={({ pressed }) => [styles.card, styles.head, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.emoji}>🍃</Text>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>Hantera stress</Text>
                <Text style={styles.cardText}>Stresskollen och återhämtning – för dig själv</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          </>
        ) : tool === null ? (
          <>
            <Text style={styles.intro}>Verktyg som hjälper dig att prioritera och fatta beslut med lugnare huvud.</Text>
            {TOOLS.map((t) => (
              <Pressable key={t.key} onPress={() => setTool(t.key)} style={({ pressed }) => [styles.card, styles.head, pressed && styles.pressed]} accessibilityRole="button">
                <Text style={styles.emoji}>{t.emoji}</Text>
                <View style={styles.flex}>
                  <Text style={styles.cardTitle}>{t.title}</Text>
                  <Text style={styles.cardText}>{t.text}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))}
          </>
        ) : (
          <>
            {tool === 'matrix' && <Matrix />}
            {tool === 'proscons' && <ProsCons />}
            {tool === 'tenTenTen' && <Steps steps={TEN_STEPS} doneText="Ett bra beslut är ett beslut du kan stå för – också när det känns svårt i stunden." />}
            <Pressable onPress={() => setTool(null)} style={styles.back} accessibilityRole="button">
              <Text style={styles.backText}>← Alla verktyg</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

type Task = { text: string; important: boolean; urgent: boolean };

function Matrix() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [text, setText] = useState('');
  const [important, setImportant] = useState(true);
  const [urgent, setUrgent] = useState(false);

  const add = () => {
    const t = text.trim();
    if (!t) return;
    setTasks((ts) => [...ts, { text: t, important, urgent }]);
    setText('');
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Viktigt eller bråttom?</Text>
      <Text style={styles.cardText}>Lägg till dina uppgifter och markera om de är viktiga och om de är bråttom.</Text>
      <TextInput
        style={[styles.input, styles.spaced]}
        value={text}
        onChangeText={setText}
        placeholder='T.ex. "förbereda styrelsemötet"'
        placeholderTextColor={colors.muted}
        onSubmitEditing={add}
        accessibilityLabel="Uppgift"
      />
      <View style={styles.toggles}>
        <Toggle label="Viktigt" on={important} onPress={() => setImportant((v) => !v)} />
        <Toggle label="Bråttom" on={urgent} onPress={() => setUrgent((v) => !v)} />
        <Pressable onPress={add} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Lägg till uppgift">
          <Text style={styles.addText}>+</Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        {QUADRANTS.map((q) => {
          const inQ = tasks.filter((t) => quadrantOf(t.important, t.urgent) === q.key);
          return (
            <View key={q.key} style={[styles.quadrant, styles[q.style]]} accessibilityLabel={q.title}>
              <Text style={styles.qTitle}>{q.title}</Text>
              <Text style={styles.qText}>{q.text}</Text>
              {inQ.map((t, i) => (
                <Pressable
                  key={`${t.text}-${i}`}
                  onLongPress={() => setTasks((ts) => ts.filter((x) => x !== t))}
                  accessibilityHint="Håll inne för att ta bort"
                >
                  <Text style={styles.qItem}>{`• ${t.text}`}</Text>
                </Pressable>
              ))}
            </View>
          );
        })}
      </View>
      <Text style={styles.hint}>
        Lägg mest tid på "Planera" – det är där det viktiga händer innan det blir bråttom. Håll inne på en uppgift för att
        ta bort den.
      </Text>
    </View>
  );
}

function Toggle({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      onPress={onPress}
      style={[styles.toggle, on && styles.toggleOn]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
    >
      <Text style={[styles.toggleText, on && styles.toggleTextOn]}>{`${on ? '✓ ' : ''}${label}`}</Text>
    </Pressable>
  );
}

function ProsCons() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [decision, setDecision] = useState('');
  const [pros, setPros] = useState<Weighted[]>([]);
  const [cons, setCons] = useState<Weighted[]>([]);
  const p = sumWeights(pros);
  const c = sumWeights(cons);

  const verdict =
    pros.length + cons.length === 0
      ? 'Lägg till för- och nackdelar så visas en sammanställning här.'
      : p > c
        ? `Fördelarna väger tyngre (${p} mot ${c}).`
        : c > p
          ? `Nackdelarna väger tyngre (${c} mot ${p}).`
          : `Det väger jämnt (${p} mot ${c}).`;

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>För och emot med vikt</Text>
      <TextInput
        style={[styles.input, styles.spaced]}
        value={decision}
        onChangeText={setDecision}
        placeholder="Vilket beslut funderar du på?"
        placeholderTextColor={colors.muted}
        accessibilityLabel="Beslut"
      />
      <WeightedList title="För" items={pros} onChange={setPros} />
      <WeightedList title="Emot" items={cons} onChange={setCons} />
      <View style={styles.result}>
        <Text style={styles.resultLabel}>{decision.trim() ? decision.trim() : 'Sammanställning'}</Text>
        <Text style={styles.resultText}>{verdict}</Text>
      </View>
      <Text style={styles.hint}>
        Siffrorna är ett stöd, inte facit. Hur känns resultatet? Om du blir besviken kan magkänslan säga något viktigt.
      </Text>
    </View>
  );
}

function WeightedList({ title, items, onChange }: { title: 'För' | 'Emot'; items: Weighted[]; onChange: (v: Weighted[]) => void }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const [weight, setWeight] = useState(2);
  const add = () => {
    const t = text.trim();
    if (!t) return;
    onChange([...items, { text: t, weight }]);
    setText('');
  };
  return (
    <View style={styles.spaced}>
      <Text style={styles.listTitle}>{`${title} (${sumWeights(items)})`}</Text>
      {items.map((it, i) => (
        <View key={`${it.text}-${i}`} style={styles.listItem}>
          <Text style={[styles.flex, styles.listItemText]}>{it.text}</Text>
          <Text style={styles.weight}>{'●'.repeat(it.weight)}</Text>
          <Pressable onPress={() => onChange(items.filter((_, k) => k !== i))} style={styles.remove} accessibilityRole="button" accessibilityLabel={`Ta bort ${it.text}`}>
            <Text style={styles.removeText}>✕</Text>
          </Pressable>
        </View>
      ))}
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        placeholder={title === 'För' ? 'En fördel …' : 'En nackdel …'}
        placeholderTextColor={colors.muted}
        onSubmitEditing={add}
        accessibilityLabel={`Ny punkt ${title}`}
      />
      <View style={styles.toggles}>
        <Text style={styles.hint}>Vikt:</Text>
        {[1, 2, 3].map((w) => (
          <Pressable
            key={w}
            onPress={() => setWeight(w)}
            style={[styles.weightButton, weight === w && styles.toggleOn]}
            accessibilityRole="radio"
            accessibilityState={{ selected: weight === w }}
            accessibilityLabel={`${title} vikt ${w}`}
          >
            <Text style={[styles.toggleText, weight === w && styles.toggleTextOn]}>{String(w)}</Text>
          </Pressable>
        ))}
        <Pressable onPress={add} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={`Lägg till ${title}`}>
          <Text style={styles.addText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
  tabTextOn: { color: colors.text },
  intro: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.info },
  head: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 24, width: 40 },
  cardTitle: { fontSize: 18, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
  chevron: { fontSize: 24, color: colors.primary, marginLeft: spacing.sm },
  paragraph: { fontSize: 15, color: colors.text, lineHeight: 23, marginTop: spacing.md },
  pressed: { opacity: 0.7 },
  back: { alignSelf: 'center', padding: spacing.sm },
  backText: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  spaced: { marginTop: spacing.md },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8, fontSize: 15, color: colors.text, backgroundColor: colors.background,
  },
  toggles: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.sm },
  toggle: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background },
  toggleOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  toggleText: { fontSize: 14, color: colors.text, fontWeight: '600' },
  toggleTextOn: { color: colors.onPrimary },
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginLeft: 'auto' },
  addText: { color: colors.onPrimary, fontSize: 24, fontWeight: '600', marginTop: -2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: spacing.lg },
  quadrant: { width: '48.5%', minHeight: 110, borderRadius: radius.md, padding: 10, marginBottom: '3%' },
  q1: { backgroundColor: colors.accentSoft },
  q2: { backgroundColor: colors.successSoft },
  q3: { backgroundColor: colors.infoSoft },
  q4: { backgroundColor: colors.surfaceAlt },
  qTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  qText: { fontSize: 11, color: colors.muted, marginTop: 2, marginBottom: 6 },
  qItem: { fontSize: 14, color: colors.text, marginTop: 3, lineHeight: 19 },
  hint: { fontSize: 13, color: colors.muted, marginTop: 6, lineHeight: 18 },
  listTitle: { fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: 6 },
  listItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background, borderRadius: radius.sm, paddingLeft: 12, marginBottom: 6 },
  listItemText: { fontSize: 15, color: colors.text, paddingVertical: 10 },
  weight: { color: colors.primary, fontSize: 12, letterSpacing: 2 },
  remove: { padding: 12 },
  removeText: { color: colors.muted },
  weightButton: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  result: { marginTop: spacing.lg, backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: spacing.md },
  resultLabel: { fontSize: 12, fontWeight: '700', color: colors.primary, textTransform: 'uppercase', letterSpacing: 1 },
  resultText: { fontSize: 17, color: colors.text, lineHeight: 24, marginTop: 6, fontWeight: '600' },
});
