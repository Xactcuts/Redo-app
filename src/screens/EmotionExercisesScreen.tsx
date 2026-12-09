import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import {
  BODY_PARTS,
  FEELINGS,
  NEEDS,
  SCENARIOS,
  SIZES,
  buildFeelingSentence,
  feelingFor,
} from '../data/feelings';
import type { RootStackParamList } from '../navigation/types';
import { Steps } from './SelfHelpExercisesScreen';
import { type Colors, radius, spacing, tintedSurface, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Emotion Exercises'>;
type Tab = 'identify' | 'express';

const CALM_STEPS = [
  { big: '🎈', title: 'Ballongandning', text: 'Lägg händerna på magen. Andas in genom näsan och blås upp magen som en ballong. Blås ut långsamt genom munnen. Gör det fem gånger.' },
  { big: '🐢', title: 'Sköldpaddan', text: 'Låtsas att du är en sköldpadda som drar in huvudet i skalet. Krama om dig själv, blunda och räkna långsamt till fem.' },
  { big: '🔢', title: 'Räkna till tio', text: 'Räkna långsamt till tio – gärna baklänges: 10, 9, 8 … Känslan brukar bli lite mindre medan du räknar.' },
  { big: '🧸', title: 'Krama något mjukt', text: 'Krama ett gosedjur, en kudde eller en vuxen du tycker om. Kramar gör kroppen lugnare.' },
  { big: '🏃', title: 'Rör på dig', text: 'Hoppa, skaka armarna eller spring en sväng. Då får den stora känslan komma ut ur kroppen.' },
];

const OTHER_WAYS = [
  { emoji: '🖍️', text: 'Rita hur känslan ser ut – vilken färg och form har den?' },
  { emoji: '✏️', text: 'Skriv ett brev eller en dagbok om hur du har det.' },
  { emoji: '🎵', text: 'Lyssna på musik som passar känslan, eller dansa.' },
  { emoji: '🧩', text: 'Leka eller bygga något medan du pratar.' },
  { emoji: '🐶', text: 'Berätta för ett husdjur eller gosedjur först – sedan för en vuxen.' },
];

export default function EmotionExercisesScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>('identify');

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, styles.hero]}>
          <Text style={styles.heroTitle}>Alla känslor är okej 🌈</Text>
          <Text style={styles.heroText}>
            Känslor kommer och går, som väder. Det finns inga fel känslor – men det kan vara bra att veta vad man känner
            och hur man kan säga det.
          </Text>
        </View>

        <View style={styles.tabs} accessibilityRole="tablist">
          {([['identify', '🔍 Vad känner jag?'], ['express', '🗣️ Säga & visa']] as const).map(([key, label]) => (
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
        </View>

        {tab === 'identify' ? <Identify onCalm={() => setTab('express')} /> : <Express />}

        <Pressable
          onPress={() => navigation.navigate('Child Support')}
          style={({ pressed }) => [styles.card, styles.help, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.helpEmoji}>💛</Text>
          <View style={styles.flex}>
            <Text style={styles.helpTitle}>Är en känsla för stor att bära själv?</Text>
            <Text style={styles.helpText}>Prata med en vuxen du litar på, eller ring BRIS på 116 111.</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ---- Vad känner jag? ----------------------------------------------------------
function Identify({ onCalm }: { onCalm: () => void }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [feeling, setFeeling] = useState<string | null>(null);
  const [body, setBody] = useState<string[]>([]);
  const [size, setSize] = useState<number | null>(null);
  const f = feelingFor(feeling);
  const s = SIZES.find((x) => x.value === size);

  const choose = (key: string) => {
    setFeeling(key === feeling ? null : key);
    setBody([]);
    setSize(null);
  };

  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Känslokartan</Text>
        <Text style={styles.cardText}>Vilken känsla liknar din just nu? Tryck på den.</Text>
        <View style={styles.grid}>
          {FEELINGS.map((x) => (
            <Pressable
              key={x.key}
              onPress={() => choose(x.key)}
              style={[styles.feeling, { backgroundColor: tintedSurface(x.color, colors) }, feeling === x.key && styles.feelingOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: feeling === x.key }}
              accessibilityLabel={x.title}
            >
              <Text style={styles.feelingEmoji}>{x.emoji}</Text>
              <Text style={styles.feelingLabel}>{x.title}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {f && (
        <View style={[styles.card, { backgroundColor: tintedSurface(f.color, colors) }]}>
          <Text style={styles.bigEmoji}>{f.emoji}</Text>
          <Text style={[styles.cardTitle, styles.center]}>{`Du känner dig ${f.label}`}</Text>
          <Text style={styles.paragraph}>{f.about}</Text>

          <Text style={styles.label}>Var känns det i kroppen?</Text>
          <View style={styles.chips}>
            {BODY_PARTS.map((b) => {
              const on = body.includes(b);
              return (
                <Pressable
                  key={b}
                  onPress={() => setBody((x) => (on ? x.filter((y) => y !== b) : [...x, b]))}
                  style={[styles.chip, on && styles.chipOn]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={b}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{b}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Hur stor är känslan?</Text>
          <View style={styles.sizes}>
            {SIZES.map((x) => (
              <Pressable
                key={x.value}
                onPress={() => setSize(x.value)}
                style={[styles.size, size === x.value && styles.sizeOn]}
                accessibilityRole="radio"
                accessibilityState={{ selected: size === x.value }}
                accessibilityLabel={`Känslan är ${x.label}`}
              >
                <Text style={styles.sizeEmoji}>{x.emoji}</Text>
              </Pressable>
            ))}
          </View>

          {(body.length > 0 || s) && (
            <View style={styles.summary}>
              <Text style={styles.summaryText}>
                {[
                  `Jag känner mig ${f.label}.`,
                  body.length ? `Det känns i ${body.map((b) => b.toLowerCase()).join(', ')}.` : '',
                  s ? `Känslan är ${s.label} ${s.emoji}` : '',
                ].filter(Boolean).join(' ')}
              </Text>
            </View>
          )}

          {f.hard && (size ?? 0) >= 4 && (
            <Pressable onPress={onCalm} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
              <Text style={styles.buttonText}>Hjälp mig att lugna känslan</Text>
            </Pressable>
          )}
        </View>
      )}

      <Detective />
    </>
  );
}

function Detective() {
  const styles = useStyles(makeStyles);
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const sc = SCENARIOS[i];
  const done = i >= SCENARIOS.length;

  if (done) {
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🕵️ Känslodetektiven</Text>
        <Text style={styles.paragraph}>Bra jobbat, detektiv! Du är duktig på att förstå hur andra kan känna sig. ⭐</Text>
        <Pressable onPress={() => { setI(0); setAnswer(null); }} style={({ pressed }) => [styles.button, styles.buttonSoft, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonSoftText}>Spela igen</Text>
        </Pressable>
      </View>
    );
  }

  const chosen = feelingFor(answer);
  const right = answer !== null && sc.accepted.includes(answer);
  const suggestion = sc.accepted.map((k) => feelingFor(k)!.label).join(' eller ');

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>🕵️ Känslodetektiven</Text>
      <Text style={styles.cardText}>{`Berättelse ${i + 1} av ${SCENARIOS.length}`}</Text>
      <Text style={styles.story}>{sc.text}</Text>
      <Text style={styles.label}>Hur tror du att det känns?</Text>
      <View style={styles.chips}>
        {sc.options.map((k) => {
          const o = feelingFor(k)!;
          const on = answer === k;
          return (
            <Pressable
              key={k}
              onPress={() => setAnswer(k)}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={o.title}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{`${o.emoji} ${o.title}`}</Text>
            </Pressable>
          );
        })}
      </View>
      {chosen && (
        <Text style={[styles.feedback, right ? styles.feedbackYes : styles.feedbackMaybe]}>
          {right
            ? `Ja! Man kan känna sig ${chosen.label} då. Fler känslor kan stämma samtidigt.`
            : `Det kan man också känna – alla är olika. Många skulle nog känna sig ${suggestion}.`}
        </Text>
      )}
      {answer && (
        <Pressable onPress={() => { setI(i + 1); setAnswer(null); }} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonText}>{i === SCENARIOS.length - 1 ? 'Klar!' : 'Nästa berättelse'}</Text>
        </Pressable>
      )}
    </View>
  );
}

// ---- Säga & visa --------------------------------------------------------------
function Express() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [feeling, setFeeling] = useState<string | null>(null);
  const [when, setWhen] = useState('');
  const [needs, setNeeds] = useState<string[]>([]);
  const sentence = buildFeelingSentence(feeling, when, needs);

  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Säg det med ord</Text>
        <Text style={styles.cardText}>Bygg en mening som du kan säga eller visa för en vuxen.</Text>

        <Text style={styles.label}>1. Jag känner mig …</Text>
        <View style={styles.chips}>
          {FEELINGS.map((x) => {
            const on = feeling === x.key;
            return (
              <Pressable
                key={x.key}
                onPress={() => setFeeling(on ? null : x.key)}
                style={[styles.chip, on && styles.chipOn]}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`Jag känner mig ${x.label}`}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{`${x.emoji} ${x.label}`}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>2. … när (valfritt)</Text>
        <TextInput
          style={styles.input}
          value={when}
          onChangeText={setWhen}
          placeholder='T.ex. "ingen vill leka med mig"'
          placeholderTextColor={colors.muted}
          accessibilityLabel="När"
        />

        <Text style={styles.label}>3. Jag skulle vilja … (valfritt)</Text>
        <View style={styles.chips}>
          {NEEDS.map((n) => {
            const on = needs.includes(n);
            return (
              <Pressable
                key={n}
                onPress={() => setNeeds((x) => (on ? x.filter((y) => y !== n) : [...x, n]))}
                style={[styles.chip, on && styles.chipOn]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={n}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{n}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sentenceBox}>
          <Text style={styles.sentence} accessibilityLiveRegion="polite">
            {sentence || 'Välj en känsla så skrivs din mening här.'}
          </Text>
        </View>
        {sentence ? <Text style={styles.hint}>Visa skärmen för en vuxen, eller läs meningen högt. 💬</Text> : null}
      </View>

      <Text style={styles.sectionTitle}>Lugna stora känslor</Text>
      <Steps steps={CALM_STEPS} doneText="Bra jobbat! Hur stor är känslan nu?" />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Andra sätt att visa känslor</Text>
        {OTHER_WAYS.map((w) => (
          <View key={w.text} style={styles.way}>
            <Text style={styles.wayEmoji}>{w.emoji}</Text>
            <Text style={styles.wayText}>{w.text}</Text>
          </View>
        ))}
      </View>
    </>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  hero: { backgroundColor: colors.accentSoft, borderColor: colors.border },
  heroTitle: { fontSize: 24, fontWeight: '800', color: colors.text },
  heroText: { fontSize: 17, color: colors.text, marginTop: 8, lineHeight: 25 },
  tabs: { flexDirection: 'row', backgroundColor: colors.accentSoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 11, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.accentText, fontWeight: '700', fontSize: 15 },
  tabTextOn: { color: colors.text },
  cardTitle: { fontSize: 22, color: colors.text, fontFamily: fonts.headingSoft },
  cardText: { fontSize: 15, color: colors.muted, marginTop: 4, lineHeight: 22 },
  paragraph: { fontSize: 17, color: colors.text, lineHeight: 26, marginTop: spacing.sm },
  sectionTitle: { fontSize: 17, color: colors.accentText, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.headingSoft },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: spacing.md },
  feeling: { width: '31%', aspectRatio: 1, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginBottom: '3.5%', borderWidth: 3, borderColor: 'transparent' },
  feelingOn: { borderColor: colors.text },
  feelingEmoji: { fontSize: 36 },
  feelingLabel: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 4 },
  bigEmoji: { fontSize: 64, textAlign: 'center' },
  label: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: spacing.lg, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 15, color: colors.text, fontWeight: '600' },
  chipTextOn: { color: colors.onPrimary },
  sizes: { flexDirection: 'row', justifyContent: 'space-between' },
  size: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'transparent' },
  sizeOn: { borderColor: colors.text, backgroundColor: colors.surface },
  sizeEmoji: { fontSize: 26 },
  summary: { marginTop: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md },
  summaryText: { fontSize: 18, color: colors.text, lineHeight: 26, fontWeight: '600' },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 16, alignItems: 'center', marginTop: spacing.md },
  buttonText: { color: colors.onPrimary, fontSize: 17, fontWeight: '800' },
  buttonSoft: { backgroundColor: colors.primarySoft },
  buttonSoftText: { color: colors.primary, fontSize: 17, fontWeight: '800' },
  story: { fontSize: 18, color: colors.text, lineHeight: 27, marginTop: spacing.md, backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: spacing.md },
  feedback: { fontSize: 16, lineHeight: 23, borderRadius: radius.sm, padding: 12, marginTop: spacing.md, fontWeight: '600' },
  feedbackYes: { color: colors.success, backgroundColor: colors.successSoft },
  feedbackMaybe: { color: colors.accentText, backgroundColor: colors.accentSoft },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8, fontSize: 16, color: colors.text, backgroundColor: colors.surface,
  },
  sentenceBox: { marginTop: spacing.lg, backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: spacing.lg },
  sentence: { fontSize: 22, color: colors.text, lineHeight: 32, fontWeight: '700', textAlign: 'center' },
  hint: { fontSize: 14, color: colors.muted, marginTop: spacing.sm, textAlign: 'center' },
  way: { flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.md },
  wayEmoji: { fontSize: 26, width: 44 },
  wayText: { flex: 1, fontSize: 17, color: colors.text, lineHeight: 25 },
  help: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accentSoft, borderColor: colors.border, marginTop: spacing.sm },
  helpEmoji: { fontSize: 28, width: 44 },
  helpTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  helpText: { fontSize: 15, color: colors.text, marginTop: 4, lineHeight: 21 },
  chevron: { fontSize: 26, color: colors.accentText, marginLeft: spacing.sm },
  pressed: { opacity: 0.7 },
});
