import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import HelplineList from '../components/HelplineList';
import { VIOLENCE_LINES } from '../data/support';
import type { RootStackParamList } from '../navigation/types';
import { Steps } from './SelfHelpExercisesScreen';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Conflict Resolution'>;
type Tab = 'guides' | 'exercises';
type ExerciseKey = 'prepare' | 'pause' | 'perspective';

const GUIDES = [
  {
    emoji: '🧊',
    title: 'Lugna ner dig först',
    body: [
      'När pulsen rusar och du blir varm i ansiktet är det svårt att tänka klart och lyssna. Då är det bättre att pausa än att fortsätta.',
      'Säg något i stil med: "Jag vill reda ut det här, men jag behöver en paus. Kan vi prata igen om 20 minuter?" Säg alltid när ni ska fortsätta, så att pausen inte känns som att du går därifrån.',
      'Använd pausen till att lugna kroppen – andas, gå en promenad – inte till att älta argument.',
    ],
  },
  {
    emoji: '💬',
    title: 'Jag-budskap i stället för du-anklagelser',
    body: [
      '"Du lyssnar aldrig!" får de flesta att gå i försvar. Prova i stället att beskriva vad som hände, vad du kände och vad du behöver.',
      'Mall: "När … (vad som hände) känner jag mig … (känsla), eftersom jag behöver … (behov). Skulle du kunna … (konkret önskan)?"',
      'Exempel: "När du tittade i mobilen medan jag berättade kände jag mig oviktig, eftersom jag behöver bli lyssnad på. Skulle du kunna lägga undan den när vi pratar?"',
    ],
  },
  {
    emoji: '👂',
    title: 'Lyssna för att förstå',
    body: [
      'Försök förstå innan du försöker bli förstådd. Låt den andra prata klart utan att avbryta.',
      'Sammanfatta med egna ord: "Om jag förstår dig rätt så …" och fråga: "Stämmer det?" Det visar att du lyssnar och minskar missförstånd.',
      'Du behöver inte hålla med för att visa förståelse. "Jag förstår att det kändes orättvist för dig" är inte samma sak som att ge upp din egen syn.',
    ],
  },
  {
    emoji: '⚠️',
    title: 'Fyra fällor – och vad du kan göra i stället',
    body: [
      'Kritik av personen ("du är så egoistisk") → beskriv i stället beteendet och din känsla med ett jag-budskap.',
      'Förakt – sarkasm, himlande med ögonen, hån → visa uppskattning för det som fungerar, även mitt i en konflikt.',
      'Försvar ("det är inte mitt fel") → leta efter den del du faktiskt kan ta ansvar för, även om den är liten.',
      'Tystnad och att stänga av → säg att du behöver en paus och när ni kan fortsätta, i stället för att bara tystna.',
    ],
  },
  {
    emoji: '🧩',
    title: 'Hitta en lösning tillsammans',
    body: [
      '1. Kom överens om vad problemet är – ett i taget.',
      '2. Lista så många lösningar ni kan, utan att värdera dem först.',
      '3. Välj en lösning som båda kan leva med och bestäm vem som gör vad.',
      '4. Prova en tid och följ upp: fungerade det? Behöver ni justera?',
    ],
  },
];

const PAUSE_STEPS = [
  { big: '🌡️', title: 'Känn efter', text: 'Bultar hjärtat, spänns käken, blir du varm? Det är kroppens signal om att det är dags för en paus.' },
  { big: '✋', title: 'Säg att du behöver en paus', text: '"Jag vill prata om det här, men jag behöver en paus. Kan vi fortsätta om 20 minuter?"' },
  { big: '🚪', title: 'Gå till en annan plats', text: 'Lämna rummet om det går. Ett annat rum, balkongen eller en kort promenad.' },
  { big: '🌬️', title: 'Lugna kroppen', text: 'Andas långsamt – längre utandning än inandning. Det tar ungefär 20 minuter för kroppen att varva ner.' },
  { big: '🔄', title: 'Kom tillbaka', text: 'Gå tillbaka när ni har bestämt. Börja gärna med: "Tack för pausen. Kan jag få börja med att lyssna på dig?"' },
];

const PERSPECTIVE_STEPS = [
  { big: '🎬', title: 'Berätta som den andra skulle', text: 'Beskriv det som hände – men från den andra personens håll. Vad såg och hörde hen?' },
  { big: '💭', title: 'Vad kan hen ha känt?', text: 'Sårad, orolig, stressad, osynlig, orättvist behandlad? Försök hitta mer än en känsla.' },
  { big: '🎯', title: 'Vad kan hen ha behövt?', text: 'Respekt, trygghet, vila, att bli tagen på allvar? Bakom de flesta utspel finns ett behov.' },
  { big: '🤲', title: 'Vad kan du ta ansvar för?', text: 'Finns det en del – även liten – där du kan säga förlåt eller göra annorlunda nästa gång?' },
  { big: '🌉', title: 'Ett första steg', text: 'Vad skulle du kunna säga eller göra för att visa att du har försökt förstå?' },
];

const EXERCISES: { key: ExerciseKey; emoji: string; title: string; text: string }[] = [
  { key: 'prepare', emoji: '📝', title: 'Förbered ett svårt samtal', text: 'Formulera vad du vill säga – utan att anklaga.' },
  { key: 'pause', emoji: '⏸️', title: 'Ta en paus', text: 'Time-out när det börjar hetta till.' },
  { key: 'perspective', emoji: '🔁', title: 'Se det från andra sidan', text: 'Förstå hur den andra kan ha upplevt det.' },
];

/** Bygger ett jag-budskap enligt icke-våldskommunikation. */
export function buildIMessage(f: { event: string; feeling: string; need: string; request: string }) {
  const clean = (s: string) => s.trim().replace(/[.!?]+$/, '');
  const parts: string[] = [];
  if (f.event.trim()) parts.push(`När ${clean(f.event)}`);
  if (f.feeling.trim()) parts.push(`${parts.length ? 'känner jag mig' : 'Jag känner mig'} ${clean(f.feeling)}`);
  if (f.need.trim()) parts.push(`eftersom jag behöver ${clean(f.need)}`);
  let text = parts.join(' ');
  if (text) text = `${text}.`;
  if (f.request.trim()) text = `${text}${text ? ' ' : ''}Skulle du kunna ${clean(f.request)}?`;
  return text;
}

export default function ConflictResolutionScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>('guides');
  const [openGuide, setOpenGuide] = useState<number | null>(null);
  const [exercise, setExercise] = useState<ExerciseKey | null>(null);

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.tabs} accessibilityRole="tablist">
          {([['guides', 'Guider'], ['exercises', 'Övningar']] as const).map(([key, label]) => (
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
          <>
            <Text style={styles.intro}>
              Konflikter hör till alla relationer – med partner, familj, vänner eller kollegor. Det går att lära sig att
              hantera dem så att relationen blir starkare i stället för sämre.
            </Text>
            {GUIDES.map((g, i) => {
              const isOpen = openGuide === i;
              return (
                <View key={g.title} style={styles.card}>
                  <Pressable
                    onPress={() => setOpenGuide(isOpen ? null : i)}
                    style={styles.head}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: isOpen }}
                  >
                    <Text style={styles.emoji}>{g.emoji}</Text>
                    <Text style={[styles.cardTitle, styles.flex]}>{g.title}</Text>
                    <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
                  </Pressable>
                  {isOpen && g.body.map((p) => <Text key={p} style={styles.paragraph}>{p}</Text>)}
                </View>
              );
            })}
          </>
        ) : exercise === null ? (
          <>
            <Text style={styles.intro}>Välj en övning. Du kan göra dem före, under eller efter en konflikt.</Text>
            {EXERCISES.map((e) => (
              <Pressable
                key={e.key}
                onPress={() => setExercise(e.key)}
                style={({ pressed }) => [styles.card, styles.head, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <Text style={styles.emoji}>{e.emoji}</Text>
                <View style={styles.flex}>
                  <Text style={styles.cardTitle}>{e.title}</Text>
                  <Text style={styles.cardText}>{e.text}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))}
            <Pressable
              onPress={() => navigation.navigate('Self-Help Exercises', { exercise: 'breathing' })}
              style={({ pressed }) => [styles.card, styles.head, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.emoji}>🌬️</Text>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>Fyrkantsandning</Text>
                <Text style={styles.cardText}>Lugna kroppen innan du pratar.</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          </>
        ) : (
          <>
            {exercise === 'prepare' && <PrepareConversation />}
            {exercise === 'pause' && <Steps steps={PAUSE_STEPS} doneText="Bra. En paus är inte att ge upp – det är att ge samtalet en chans." />}
            {exercise === 'perspective' && <Steps steps={PERSPECTIVE_STEPS} doneText="Att försöka förstå någon är ett av de starkaste sätten att lösa en konflikt." />}
            <Pressable onPress={() => setExercise(null)} style={styles.back} accessibilityRole="button">
              <Text style={styles.backText}>← Alla övningar</Text>
            </Pressable>
          </>
        )}

        <View style={[styles.card, styles.warning]}>
          <Text style={styles.warningTitle}>När det inte är en vanlig konflikt</Text>
          <Text style={styles.warningText}>
            Hot, våld, att bli kontrollerad, kränkt eller rädd för någon du lever nära är inte en konflikt som ska lösas
            med bättre kommunikation. Det är aldrig ditt fel, och du har rätt till stöd och skydd.
          </Text>
          <HelplineList lines={VIOLENCE_LINES} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function PrepareConversation() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [event, setEvent] = useState('');
  const [feeling, setFeeling] = useState('');
  const [need, setNeed] = useState('');
  const [request, setRequest] = useState('');
  const message = buildIMessage({ event, feeling, need, request });

  const fields = [
    { label: '1. Vad hände?', hint: 'Bara det som hände, som en kamera skulle se det – utan tolkningar.', value: event, set: setEvent, placeholder: 'du kom hem en timme senare än vi sagt' },
    { label: '2. Vad kände du?', hint: 'T.ex. ledsen, orolig, sårad, frustrerad, ensam.', value: feeling, set: setFeeling, placeholder: 'orolig' },
    { label: '3. Vad behöver du?', hint: 'T.ex. trygghet, respekt, vila, att bli lyssnad på.', value: need, set: setNeed, placeholder: 'kunna lita på det vi bestämmer' },
    { label: '4. Vad vill du be om?', hint: 'Något konkret som den andra kan göra.', value: request, set: setRequest, placeholder: 'skicka ett sms om du blir sen' },
  ];

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Förbered ett svårt samtal</Text>
      <Text style={styles.cardText}>Fyll i stegen så formulerar appen ett jag-budskap du kan utgå från.</Text>
      {fields.map((f) => (
        <View key={f.label} style={styles.field}>
          <Text style={styles.label}>{f.label}</Text>
          <Text style={styles.hint}>{f.hint}</Text>
          <TextInput
            style={styles.input}
            value={f.value}
            onChangeText={f.set}
            placeholder={`T.ex. "${f.placeholder}"`}
            placeholderTextColor={colors.muted}
            accessibilityLabel={f.label}
          />
        </View>
      ))}
      <View style={styles.result}>
        <Text style={styles.resultLabel}>Så här kan du säga det</Text>
        <Text style={styles.resultText} accessibilityLiveRegion="polite">
          {message || 'Ditt jag-budskap visas här när du börjar fylla i.'}
        </Text>
      </View>
      <Text style={styles.hint}>
        Tips: välj ett lugnt tillfälle, säg det med egna ord och var beredd att lyssna på svaret.
      </Text>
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
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 24, width: 40 },
  cardTitle: { fontSize: 18, color: colors.text, fontFamily: fonts.headingSoft },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
  chevron: { fontSize: 24, color: colors.primary, marginLeft: spacing.sm },
  paragraph: { fontSize: 15, color: colors.text, lineHeight: 23, marginTop: spacing.md },
  pressed: { opacity: 0.7 },
  back: { alignSelf: 'center', padding: spacing.sm, marginBottom: spacing.md },
  backText: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  field: { marginTop: spacing.lg },
  label: { fontSize: 15, fontWeight: '700', color: colors.text },
  hint: { fontSize: 13, color: colors.muted, marginTop: 2, marginBottom: 8, lineHeight: 18 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8, fontSize: 15, color: colors.text, backgroundColor: colors.background,
  },
  result: { marginTop: spacing.lg, backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  resultLabel: { fontSize: 15, color: colors.primary, fontFamily: fonts.headingSoft },
  resultText: { fontSize: 17, color: colors.text, lineHeight: 25, marginTop: 6 },
  warning: { backgroundColor: colors.accentSoft, borderColor: colors.border, marginTop: spacing.md },
  warningTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  warningText: { fontSize: 14, color: colors.text, opacity: 0.85, marginTop: 6, lineHeight: 21 },
});
