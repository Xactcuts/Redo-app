import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import HelplineList from '../components/HelplineList';
import { HELPLINES } from '../data/support';
import type { ExerciseId, RootStackParamList } from '../navigation/types';
import { Steps } from './SelfHelpExercisesScreen';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Stress Management'>;
type Tab = 'exercises' | 'guides';
type ExerciseKey = 'check' | 'sort' | 'worry';

// ---- Stresskollen -----------------------------------------------------------
export const STRESS_QUESTIONS = [
  'Jag har sovit dåligt eller vaknat tidigt och inte kunnat somna om',
  'Jag har haft svårt att koncentrera mig eller komma ihåg saker',
  'Jag har blivit irriterad eller fått kort stubin',
  'Jag har haft spänningar, huvudvärk, hjärtklappning eller ont i magen',
  'Jag har oroat mig mycket och haft svårt att koppla av',
  'Jag har inte orkat med saker som brukar ge mig energi',
];
export const STRESS_OPTIONS = ['Inte alls', 'Några dagar', 'Mer än hälften av dagarna', 'Nästan varje dag'];

export function scoreStress(answers: (number | null)[]) {
  const score = answers.reduce<number>((s, a) => s + (a ?? 0), 0);
  const level: 'low' | 'medium' | 'high' = score <= 5 ? 'low' : score <= 11 ? 'medium' : 'high';
  return { score, max: STRESS_QUESTIONS.length * 3, level };
}

const LEVEL_TEXT = {
  low: {
    title: 'Det verkar som att du har en hanterbar nivå av stress just nu',
    text: 'Fortsätt med det som ger dig återhämtning. Det är bra att göra stresskollen igen om det blir mer intensivt.',
  },
  medium: {
    title: 'Du har en del tecken på stress',
    text: 'Försök hitta lite återhämtning varje dag och se över om något kan tas bort eller skjutas upp. Om det håller i sig i mer än ett par veckor – prata med någon, t.ex. din vårdcentral eller 1177.',
  },
  high: {
    title: 'Du har många tecken på stress',
    text: 'Det låter som att du har det tufft. Långvarig stress utan återhämtning kan göra en sjuk, och det är klokt att söka hjälp tidigt. Kontakta din vårdcentral eller ring 1177 för råd.',
  },
};

// ---- Guider -----------------------------------------------------------------
const GUIDES = [
  {
    emoji: '⚡',
    title: 'Vad är stress?',
    body: [
      'Stress är kroppens sätt att göra sig redo för en utmaning: pulsen ökar, musklerna spänns och du blir mer alert. Kortvarig stress är normal och kan till och med vara bra.',
      'Problemet uppstår när stressen pågår länge utan att kroppen får tid att återhämta sig. Det är balansen mellan belastning och återhämtning som avgör.',
    ],
  },
  {
    emoji: '🚦',
    title: 'Varningssignaler vid långvarig stress',
    body: [
      'Sömnproblem, svårt att koncentrera sig och komma ihåg, irritation, nedstämdhet, oro, hjärtklappning, yrsel, magbesvär och värk i nacke och axlar.',
      'Ett viktigt tecken är att inte orka med det som brukar ge energi, eller att vilan inte längre hjälper.',
      'Om du känner igen flera av de här och det har pågått i mer än två veckor – kontakta din vårdcentral eller ring 1177. Ju tidigare du får stöd, desto snabbare brukar man återhämta sig.',
    ],
  },
  {
    emoji: '🔋',
    title: 'Återhämtning',
    body: [
      'Återhämtning är inte bara sömn och semester – små pauser varje dag gör stor skillnad.',
      'Gör en lista med saker som ger dig energi: en promenad, musik, att laga mat, träffa en vän, läsa. Planera in minst en av dem varje dag, även när det känns som att du inte har tid.',
      'Byt aktivitet: om du sitter still mycket, rör på dig. Om du är bland människor hela dagen, ta en stund för dig själv.',
    ],
  },
  {
    emoji: '😴',
    title: 'Sömn',
    body: [
      'Försök gå och lägga dig och gå upp ungefär samma tid varje dag – även på helger.',
      'Varva ner en stund innan du ska sova. Lägg undan mobilen, dämpa ljuset och undvik koffein sent på dagen.',
      'Ligger du och vrider dig? Gå upp en stund och gör något lugnt, och gå tillbaka när du blir sömnig.',
    ],
  },
  {
    emoji: '🗂️',
    title: 'Planera och prioritera',
    body: [
      'Skriv ner allt som snurrar i huvudet. Det frigör energi att inte behöva komma ihåg allt.',
      'Välj ut högst tre saker som är viktigast i dag. Resten får vänta.',
      'Dela upp stora uppgifter i små steg och börja med det första. Öva på att säga nej, eller "inte nu", till det som inte är viktigt.',
    ],
  },
  {
    emoji: '🌳',
    title: 'Rörelse och natur',
    body: [
      'Fysisk aktivitet är ett av de mest effektiva sätten att sänka stressnivån. Det behöver inte vara träning – en rask promenad räcker.',
      'Att vara ute i naturen, även en kort stund i en park, kan hjälpa kroppen att varva ner.',
    ],
  },
];

const WORRY_STEPS = [
  { big: '🕓', title: 'Välj en orostid', text: 'Bestäm en tid varje dag, t.ex. 15 minuter klockan 17. Inte precis innan du ska sova.' },
  { big: '📝', title: 'Skriv ner oron när den kommer', text: 'När en orostanke dyker upp under dagen – skriv ner den kort och säg till dig själv: "Det tar jag på orostiden."' },
  { big: '↩️', title: 'Återvänd till nuet', text: 'Rikta uppmärksamheten mot det du gör just nu. Det är okej att oron finns kvar i bakgrunden.' },
  { big: '🪑', title: 'På orostiden', text: 'Gå igenom listan. Fråga dig: kan jag göra något åt det här? Om ja – vad är första steget? Om nej – kan jag släppa det för i dag?' },
  { big: '🛑', title: 'Avsluta i tid', text: 'När tiden är slut, lägg undan listan och gör något annat. Många märker att oron krymper när den får en egen plats.' },
];

const CALM_LINKS: { emoji: string; title: string; text: string; exercise: ExerciseId }[] = [
  { emoji: '🌬️', title: 'Fyrkantsandning', text: 'Två minuter för att lugna kroppen', exercise: 'breathing' },
  { emoji: '🧘', title: 'Muskelavslappning', text: 'Släpp spänningar i kroppen', exercise: 'muscle' },
  { emoji: '🪷', title: 'Guidad meditation', text: '3–10 minuter för att landa', exercise: 'meditation' },
];

const EXERCISES: { key: ExerciseKey; emoji: string; title: string; text: string }[] = [
  { key: 'check', emoji: '📋', title: 'Stresskollen', text: 'Sex frågor om de senaste två veckorna' },
  { key: 'sort', emoji: '🧺', title: 'Sortera stressen', text: 'Vad kan du påverka – och vad kan du släppa?' },
  { key: 'worry', emoji: '🕓', title: 'Tid för oro', text: 'Skjut upp oron till en bestämd tid' },
];

export default function StressManagementScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>('exercises');
  const [exercise, setExercise] = useState<ExerciseKey | null>(null);
  const [openGuide, setOpenGuide] = useState<number | null>(null);

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.tabs} accessibilityRole="tablist">
          {([['exercises', 'Övningar'], ['guides', 'Guider']] as const).map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => {
                setTab(key);
                setExercise(null);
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
          GUIDES.map((g, i) => {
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
          })
        ) : exercise === null ? (
          <>
            <Text style={styles.intro}>Välj en övning. Du kan också lugna kroppen direkt med någon av övningarna längre ner.</Text>
            {EXERCISES.map((e) => (
              <Pressable key={e.key} onPress={() => setExercise(e.key)} style={({ pressed }) => [styles.card, styles.head, pressed && styles.pressed]} accessibilityRole="button">
                <Text style={styles.emoji}>{e.emoji}</Text>
                <View style={styles.flex}>
                  <Text style={styles.cardTitle}>{e.title}</Text>
                  <Text style={styles.cardText}>{e.text}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))}
            <Text style={styles.sectionTitle}>Lugna kroppen</Text>
            {CALM_LINKS.map((l) => (
              <Pressable
                key={l.exercise}
                onPress={() => navigation.navigate('Self-Help Exercises', { exercise: l.exercise })}
                style={({ pressed }) => [styles.card, styles.head, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <Text style={styles.emoji}>{l.emoji}</Text>
                <View style={styles.flex}>
                  <Text style={styles.cardTitle}>{l.title}</Text>
                  <Text style={styles.cardText}>{l.text}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))}
          </>
        ) : (
          <>
            {exercise === 'check' && <StressCheck />}
            {exercise === 'sort' && <SortStress />}
            {exercise === 'worry' && <Steps steps={WORRY_STEPS} doneText="Prova i en vecka – oron brukar bli lättare att hantera när den har en egen tid." />}
            <Pressable onPress={() => setExercise(null)} style={styles.back} accessibilityRole="button">
              <Text style={styles.backText}>← Alla övningar</Text>
            </Pressable>
          </>
        )}

        <Text style={styles.footer}>
          Har stressen pågått länge, eller mår du mycket dåligt? Kontakta din vårdcentral eller ring 1177. Vid akut fara – ring 112.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function StressCheck() {
  const styles = useStyles(makeStyles);
  const [answers, setAnswers] = useState<(number | null)[]>(STRESS_QUESTIONS.map(() => null));
  const [showResult, setShowResult] = useState(false);
  const answered = answers.every((a) => a !== null);
  const { score, max, level } = scoreStress(answers);

  if (showResult) {
    const t = LEVEL_TEXT[level];
    return (
      <View style={styles.card}>
        <Text style={styles.resultScore}>{`${score} av ${max}`}</Text>
        <View style={styles.meter}>
          <View style={[styles.meterFill, level === 'high' ? styles.meterHigh : level === 'medium' ? styles.meterMid : styles.meterLow, { width: `${(score / max) * 100}%` }]} />
        </View>
        <Text style={styles.resultTitle}>{t.title}</Text>
        <Text style={styles.cardText}>{t.text}</Text>
        {level !== 'low' && <HelplineList lines={HELPLINES.filter((h) => h.title === '1177')} tone="calm" />}
        <Text style={styles.disclaimer}>Stresskollen är ett stöd för att reflektera – inte en diagnos.</Text>
        <Pressable
          onPress={() => {
            setAnswers(STRESS_QUESTIONS.map(() => null));
            setShowResult(false);
          }}
          style={({ pressed }) => [styles.button, styles.buttonSoft, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.buttonSoftText}>Gör om</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Stresskollen</Text>
      <Text style={styles.cardText}>Hur ofta har du känt så här de senaste två veckorna?</Text>
      {STRESS_QUESTIONS.map((q, qi) => (
        <View key={q} style={styles.question}>
          <Text style={styles.questionText}>{q}</Text>
          <View style={styles.options}>
            {STRESS_OPTIONS.map((o, oi) => {
              const on = answers[qi] === oi;
              return (
                <Pressable
                  key={o}
                  onPress={() => setAnswers((a) => a.map((v, k) => (k === qi ? oi : v)))}
                  style={[styles.option, on && styles.optionOn]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${q}: ${o}`}
                >
                  <Text style={[styles.optionText, on && styles.optionTextOn]}>{o}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      <Pressable
        onPress={() => setShowResult(true)}
        disabled={!answered}
        style={({ pressed }) => [styles.button, !answered && styles.disabled, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>{answered ? 'Visa resultat' : 'Svara på alla frågor'}</Text>
      </Pressable>
    </View>
  );
}

type Stressor = { text: string; control: 'yes' | 'no' | null; step: string };

function SortStress() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [items, setItems] = useState<Stressor[]>([]);
  const [text, setText] = useState('');

  const add = () => {
    const t = text.trim();
    if (!t) return;
    setItems((i) => [...i, { text: t, control: null, step: '' }]);
    setText('');
  };
  const update = (idx: number, patch: Partial<Stressor>) => setItems((i) => i.map((s, k) => (k === idx ? { ...s, ...patch } : s)));

  const canDo = items.filter((s) => s.control === 'yes');
  const letGo = items.filter((s) => s.control === 'no');

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Sortera stressen</Text>
      <Text style={styles.cardText}>Skriv ner allt som stressar dig just nu – stort som smått. Sortera sedan varje sak.</Text>
      <View style={styles.addRow}>
        <TextInput
          style={[styles.input, styles.flex]}
          value={text}
          onChangeText={setText}
          placeholder='T.ex. "tentan på fredag"'
          placeholderTextColor={colors.muted}
          onSubmitEditing={add}
          returnKeyType="done"
          accessibilityLabel="Vad stressar dig?"
        />
        <Pressable onPress={add} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Lägg till">
          <Text style={styles.addText}>+</Text>
        </Pressable>
      </View>

      {items.map((s, i) => (
        <View key={`${s.text}-${i}`} style={styles.stressor}>
          <Text style={styles.stressorText}>{s.text}</Text>
          <View style={styles.options}>
            {([['yes', 'Kan påverka'], ['no', 'Kan inte påverka']] as const).map(([key, label]) => (
              <Pressable
                key={key}
                onPress={() => update(i, { control: key })}
                style={[styles.option, s.control === key && styles.optionOn]}
                accessibilityRole="radio"
                accessibilityState={{ selected: s.control === key }}
                accessibilityLabel={`${s.text}: ${label}`}
              >
                <Text style={[styles.optionText, s.control === key && styles.optionTextOn]}>{label}</Text>
              </Pressable>
            ))}
          </View>
          {s.control === 'yes' && (
            <TextInput
              style={[styles.input, styles.stepInput]}
              value={s.step}
              onChangeText={(v) => update(i, { step: v })}
              placeholder="Minsta första steg?"
              placeholderTextColor={colors.muted}
              accessibilityLabel={`Första steg för ${s.text}`}
            />
          )}
        </View>
      ))}

      {(canDo.length > 0 || letGo.length > 0) && (
        <View style={styles.summary}>
          {canDo.length > 0 && (
            <>
              <Text style={styles.summaryTitle}>Det här kan du göra något åt</Text>
              {canDo.map((s) => (
                <Text key={s.text} style={styles.summaryItem}>{`• ${s.text}${s.step.trim() ? ` → ${s.step.trim()}` : ''}`}</Text>
              ))}
              <Text style={styles.hint}>Välj ett av stegen och gör det i dag. Resten kan vänta.</Text>
            </>
          )}
          {letGo.length > 0 && (
            <>
              <Text style={[styles.summaryTitle, canDo.length > 0 && styles.summarySpacing]}>Det här kan du försöka släppa</Text>
              {letGo.map((s) => (
                <Text key={s.text} style={styles.summaryItem}>{`• ${s.text}`}</Text>
              ))}
              <Text style={styles.hint}>
                Det du inte kan påverka är okej att känna oro för – men du behöver inte lösa det. Prova "Tid för oro"
                eller en andningsövning när det dyker upp.
              </Text>
            </>
          )}
        </View>
      )}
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
  tabText: { color: colors.primary, fontWeight: '600', fontSize: 14 },
  tabTextOn: { color: colors.text, fontWeight: '700' },
  intro: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
  sectionTitle: { fontSize: 17, color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.headingSoft },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 24, width: 40 },
  cardTitle: { fontSize: 18, color: colors.text, fontFamily: fonts.headingSoft },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
  chevron: { fontSize: 24, color: colors.primary, marginLeft: spacing.sm },
  paragraph: { fontSize: 15, color: colors.text, lineHeight: 23, marginTop: spacing.md },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.45 },
  back: { alignSelf: 'center', padding: spacing.sm, marginBottom: spacing.md },
  backText: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  question: { marginTop: spacing.lg },
  questionText: { fontSize: 15, fontWeight: '600', color: colors.text, lineHeight: 21, marginBottom: spacing.sm },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  option: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background },
  optionOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { fontSize: 13, color: colors.text },
  optionTextOn: { color: colors.onPrimary, fontWeight: '600' },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 15, alignItems: 'center', marginTop: spacing.lg },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  buttonSoft: { backgroundColor: colors.primarySoft },
  buttonSoftText: { color: colors.primary, fontSize: 16, fontWeight: '700' },
  resultScore: { fontSize: 36, fontWeight: '800', color: colors.text, textAlign: 'center' },
  meter: { height: 10, borderRadius: 5, backgroundColor: colors.border, overflow: 'hidden', marginTop: spacing.sm, marginBottom: spacing.md },
  meterFill: { height: '100%', borderRadius: 5 },
  meterLow: { backgroundColor: colors.successBg },
  meterMid: { backgroundColor: colors.accent },
  meterHigh: { backgroundColor: colors.dangerLine },
  resultTitle: { fontSize: 17, fontWeight: '700', color: colors.text, lineHeight: 23 },
  disclaimer: { fontSize: 12, color: colors.muted, marginTop: spacing.md, fontStyle: 'italic' },
  addRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8, fontSize: 15, color: colors.text, backgroundColor: colors.background,
  },
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginLeft: spacing.sm },
  addText: { color: colors.onPrimary, fontSize: 24, fontWeight: '600', marginTop: -2 },
  stressor: { marginTop: spacing.md, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.background },
  stressorText: { fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  stepInput: { marginTop: spacing.sm, backgroundColor: colors.surface },
  summary: { marginTop: spacing.lg, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.primarySoft },
  summaryTitle: { fontSize: 14, fontWeight: '800', color: colors.primary },
  summarySpacing: { marginTop: spacing.md },
  summaryItem: { fontSize: 15, color: colors.text, marginTop: 6, lineHeight: 21 },
  hint: { fontSize: 13, color: colors.muted, marginTop: 6, lineHeight: 18 },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.lg, lineHeight: 18 },
});
