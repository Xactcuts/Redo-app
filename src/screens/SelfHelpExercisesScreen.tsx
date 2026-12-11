import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import type { ExerciseId, RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';
import { useEntitlement } from '../access/EntitlementContext';
import { FEATURE_TIER, type Tier } from '../access/tiers';
import RequireTier, { TierBadge } from '../components/RequireTier';

type Props = StackScreenProps<RootStackParamList, 'Self-Help Exercises'>;

const EXERCISES: { id: ExerciseId; emoji: string; title: string; time: string; text: string }[] = [
  { id: 'meditation', emoji: '🪷', title: 'Guidad meditation', time: '3–10 min', text: 'Lugna instruktioner som hjälper dig att landa i andningen och kroppen.' },
  { id: 'breathing', emoji: '🌬️', title: 'Fyrkantsandning', time: '2–4 min', text: 'Andas in, håll, andas ut, håll – fyra sekunder var. Lugnar kroppen när det känns stressigt.' },
  { id: 'grounding', emoji: '🌳', title: 'Jordning 5-4-3-2-1', time: '3–5 min', text: 'Använd dina sinnen för att landa i nuet när tankarna snurrar eller ångesten växer.' },
  { id: 'muscle', emoji: '🧘', title: 'Muskelavslappning', time: '5–8 min', text: 'Spänn och släpp en muskelgrupp i taget och känn skillnaden mellan spänning och vila.' },
];

// Andning och jordning är gratis – de länkas från krisskärmarna. Meditation och muskelavslappning kräver Premium.
const EXERCISE_TIER: Record<ExerciseId, Tier> = {
  breathing: 'free',
  grounding: 'free',
  meditation: FEATURE_TIER.selfHelpMeditation,
  muscle: FEATURE_TIER.selfHelpMuscle,
};

const GROUNDING = [
  { big: '5', title: 'saker du kan se', text: 'Titta dig omkring. Säg tyst för dig själv vad du ser – en färg, en form, ett ljus.' },
  { big: '4', title: 'saker du kan känna', text: 'Känn tyget mot huden, fötterna mot golvet, temperaturen i luften.' },
  { big: '3', title: 'saker du kan höra', text: 'Lyssna efter ljud nära och långt bort – trafik, din andning, ett surr.' },
  { big: '2', title: 'saker du kan lukta', text: 'Ta ett lugnt andetag genom näsan. Hittar du inget, tänk på en doft du tycker om.' },
  { big: '1', title: 'sak du kan smaka', text: 'Lägg märke till smaken i munnen, eller ta en klunk vatten.' },
];

const MUSCLE = [
  { big: '✋', title: 'Händer', text: 'Knyt händerna hårt i 5 sekunder … släpp och känn hur de blir tunga och varma i 10 sekunder.' },
  { big: '💪', title: 'Armar', text: 'Böj armarna och spänn överarmarna i 5 sekunder … släpp och låt dem vila.' },
  { big: '🙆', title: 'Axlar', text: 'Dra upp axlarna mot öronen i 5 sekunder … släpp och låt dem sjunka ner.' },
  { big: '😌', title: 'Ansikte', text: 'Knip ihop ögonen och bit ihop lätt i 5 sekunder … släpp och slappna av i käken.' },
  { big: '🫁', title: 'Mage', text: 'Spänn magmusklerna i 5 sekunder … släpp och andas lugnt ner i magen.' },
  { big: '🦵', title: 'Ben och fötter', text: 'Sträck på benen och böj tårna uppåt i 5 sekunder … släpp och känn tyngden.' },
  { big: '🌙', title: 'Hela kroppen', text: 'Ligg eller sitt kvar en stund. Känn hur hela kroppen är tung och avslappnad.' },
];

export default function SelfHelpExercisesScreen({ route, navigation }: Props) {
  const styles = useStyles(makeStyles);
  const [active, setActive] = useState<ExerciseId | null>(route.params?.exercise ?? null);
  const current = EXERCISES.find((e) => e.id === active);
  const { allows } = useEntitlement();

  useEffect(() => {
    navigation.setOptions({ title: current ? current.title : 'Självhjälp' });
  }, [current, navigation]);

  if (current) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
        <RequireTier tier={EXERCISE_TIER[current.id]} feature={current.title.toLowerCase()}>
          {current.id === 'meditation' && <Meditation />}
          {current.id === 'breathing' && <Breathing autostart={!!route.params?.autostart} />}
          {current.id === 'grounding' && <Steps steps={GROUNDING} doneText="Bra jobbat. Märk hur det känns i kroppen just nu." />}
          {current.id === 'muscle' && <Steps steps={MUSCLE} doneText="Klart. Ta med dig lugnet in i resten av dagen." />}
        </RequireTier>
        <Pressable onPress={() => setActive(null)} style={styles.back} accessibilityRole="button">
          <Text style={styles.backText}>← Alla övningar</Text>
        </Pressable>
        <Text style={styles.footer}>
          Om du mår mycket dåligt eller tänker på att skada dig själv – ring 112 eller Självmordslinjen 90101.
        </Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Text style={styles.intro}>Korta övningar du kan göra var som helst. Välj den som passar dig just nu.</Text>
      {EXERCISES.map((e) => (
        <Pressable
          key={e.id}
          onPress={() => setActive(e.id)}
          style={({ pressed }) => [styles.card, styles.exercise, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.exEmoji}>{e.emoji}</Text>
          <View style={styles.flex}>
            <View style={styles.exHead}>
              <Text style={styles.exTitle}>{e.title}</Text>
              <Text style={styles.exTime}>{e.time}</Text>
            </View>
            <Text style={styles.exText}>{e.text}</Text>
            {!allows(EXERCISE_TIER[e.id]) && <TierBadge tier={EXERCISE_TIER[e.id]} />}
          </View>
        </Pressable>
      ))}
      <Text style={styles.footer}>
        Övningarna ersätter inte vård. Om du mår mycket dåligt – ring 112 eller Självmordslinjen 90101.
      </Text>
    </ScrollView>
  );
}

// ---- Guidad meditation ------------------------------------------------------
const MEDITATION_PROMPTS = [
  'Sätt dig bekvämt. Låt händerna vila och blunda om det känns okej.',
  'Lägg märke till din andning. Du behöver inte ändra den – bara följ den.',
  'Känn hur luften strömmar in genom näsan … och ut igen.',
  'Om tankarna vandrar iväg är det helt okej. Lägg märke till det och återvänd vänligt till andningen.',
  'Flytta uppmärksamheten till kroppen. Känn kontakten mot stolen eller golvet.',
  'Släpp taget om spänningar i axlar, käke och panna.',
  'Låt varje utandning bli lite längre och lugnare än inandningen.',
  'Var här, just nu. Det finns inget du behöver göra eller prestera.',
  'Börja sakta återvända. Rör lite på fingrar och tår.',
  'Öppna ögonen när du är redo. Tack för att du tog dig tid för dig själv.',
];
const LENGTHS = [3, 5, 10];

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function Meditation() {
  const styles = useStyles(makeStyles);
  const [minutes, setMinutes] = useState(5);
  const [state, setState] = useState<'idle' | 'running' | 'paused' | 'done'>('idle');
  const [elapsed, setElapsed] = useState(0);
  const total = minutes * 60;

  useEffect(() => {
    if (state !== 'running') return;
    const timer = setInterval(() => {
      setElapsed((e) => {
        if (e + 1 >= total) {
          setState('done');
          return total;
        }
        return e + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [state, total]);

  const promptIndex = Math.min(
    MEDITATION_PROMPTS.length - 1,
    Math.floor((elapsed / total) * MEDITATION_PROMPTS.length),
  );

  function start() {
    setElapsed(0);
    setState('running');
  }

  if (state === 'idle') {
    return (
      <View style={styles.card}>
        <Text style={styles.cardText}>
          Hitta en plats där du kan sitta ostört en stund. Välj hur länge du vill meditera.
        </Text>
        <View style={[styles.row, styles.lengths]}>
          {LENGTHS.map((m) => (
            <Pressable
              key={m}
              onPress={() => setMinutes(m)}
              style={[styles.length, minutes === m && styles.lengthOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: minutes === m }}
              accessibilityLabel={`${m} minuter`}
            >
              <Text style={[styles.lengthText, minutes === m && styles.lengthTextOn]}>{m} min</Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={start} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonText}>Börja meditera</Text>
        </Pressable>
      </View>
    );
  }

  if (state === 'done') {
    return (
      <View style={styles.card}>
        <View style={styles.stepBody}>
          <Text style={styles.big}>🪷</Text>
          <Text style={styles.stepTitle}>{`Klart – ${minutes} minuter för dig själv.`}</Text>
          <Text style={styles.stepText}>Lägg märke till hur kroppen och tankarna känns nu jämfört med innan.</Text>
        </View>
        <Pressable onPress={() => setState('idle')} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonText}>Meditera igen</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.meterTrack}>
        <View style={[styles.meterFill, { width: `${(elapsed / total) * 100}%` }]} />
      </View>
      <Text style={styles.timeLeft}>{`${mmss(total - elapsed)} kvar`}</Text>
      <View style={styles.stepBody}>
        <Text style={styles.prompt}>{MEDITATION_PROMPTS[promptIndex]}</Text>
      </View>
      <View style={styles.row}>
        <Pressable
          onPress={() => setState('idle')}
          style={({ pressed }) => [styles.button, styles.buttonSecondary, styles.flex, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Avsluta</Text>
        </Pressable>
        <View style={styles.gap} />
        <Pressable
          onPress={() => setState(state === 'running' ? 'paused' : 'running')}
          style={({ pressed }) => [styles.button, styles.flex, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>{state === 'running' ? 'Paus' : 'Fortsätt'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ---- Fyrkantsandning med animerad cirkel ------------------------------------
const PHASES = [
  { label: 'Andas in', to: 1 },
  { label: 'Håll', to: 1 },
  { label: 'Andas ut', to: 0.55 },
  { label: 'Håll', to: 0.55 },
];
const PHASE_SECONDS = 4;

function Breathing({ autostart = false }: { autostart?: boolean }) {
  const styles = useStyles(makeStyles);
  const scale = useRef(new Animated.Value(0.55)).current;
  const [running, setRunning] = useState(autostart);
  const [phase, setPhase] = useState(0);
  const [count, setCount] = useState(PHASE_SECONDS);
  const [rounds, setRounds] = useState(0);

  useEffect(() => {
    if (!running) return;
    let p = 0;
    let c = PHASE_SECONDS;
    const animate = (i: number) =>
      Animated.timing(scale, {
        toValue: PHASES[i].to,
        duration: PHASE_SECONDS * 1000,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start();
    setPhase(0);
    setCount(PHASE_SECONDS);
    animate(0);
    const timer = setInterval(() => {
      c -= 1;
      if (c === 0) {
        p = (p + 1) % PHASES.length;
        if (p === 0) setRounds((r) => r + 1);
        c = PHASE_SECONDS;
        setPhase(p);
        animate(p);
      }
      setCount(c);
    }, 1000);
    return () => {
      clearInterval(timer);
      scale.stopAnimation();
    };
  }, [running, scale]);

  function toggle() {
    if (running) {
      setRunning(false);
      Animated.timing(scale, { toValue: 0.55, duration: 600, useNativeDriver: true }).start();
    } else {
      setRounds(0);
      setRunning(true);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardText}>
        Sitt bekvämt. Följ cirkeln: andas in medan den växer, håll, andas ut medan den krymper, håll.
      </Text>
      <View style={styles.circleArea}>
        <Animated.View style={[styles.circleOuter, { transform: [{ scale }] }]} />
        <View style={styles.circleCenter}>
          <Text style={styles.phase}>{running ? PHASES[phase].label : 'Redo?'}</Text>
          {running && <Text style={styles.count}>{count}</Text>}
        </View>
      </View>
      <Text style={styles.rounds}>{rounds > 0 ? `${rounds} varv klara` : 'Fyra varv brukar räcka'}</Text>
      <Pressable
        onPress={toggle}
        style={({ pressed }) => [styles.button, running && styles.buttonSecondary, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, running && styles.buttonTextSecondary]}>{running ? 'Avsluta' : 'Starta'}</Text>
      </Pressable>
    </View>
  );
}

// ---- Steg-för-steg-övning (jordning, muskelavslappning m.fl.) -----------------
export function Steps({ steps, doneText }: { steps: { big: string; title: string; text: string }[]; doneText: string }) {
  const styles = useStyles(makeStyles);
  const [i, setI] = useState(0);
  const done = i >= steps.length;
  const step = steps[Math.min(i, steps.length - 1)];

  return (
    <View style={styles.card}>
      <View style={styles.progress}>
        {steps.map((s, k) => (
          <View key={s.title} style={[styles.dot, k < i && styles.dotDone, k === i && styles.dotActive]} />
        ))}
      </View>
      {done ? (
        <View style={styles.stepBody}>
          <Text style={styles.big}>🌿</Text>
          <Text style={styles.stepTitle}>{doneText}</Text>
        </View>
      ) : (
        <View style={styles.stepBody}>
          <Text style={styles.big}>{step.big}</Text>
          <Text style={styles.stepTitle}>{step.title}</Text>
          <Text style={styles.stepText}>{step.text}</Text>
        </View>
      )}
      <View style={styles.row}>
        <Pressable
          onPress={() => setI(Math.max(0, i - 1))}
          disabled={i === 0}
          style={({ pressed }) => [styles.button, styles.buttonSecondary, styles.flex, i === 0 && styles.disabled, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Tillbaka</Text>
        </Pressable>
        <View style={styles.gap} />
        <Pressable
          onPress={() => setI(done ? 0 : i + 1)}
          style={({ pressed }) => [styles.button, styles.flex, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>{done ? 'Börja om' : i === steps.length - 1 ? 'Klar' : 'Nästa'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const CIRCLE = 220;
const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  intro: { fontSize: 15, color: colors.muted, lineHeight: 21, marginBottom: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  cardText: { fontSize: 15, color: colors.muted, lineHeight: 21, textAlign: 'center' },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  exercise: { flexDirection: 'row', alignItems: 'flex-start' },
  exEmoji: { fontSize: 32, marginRight: spacing.md },
  exHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  exTitle: { fontSize: 19, fontFamily: fonts.headingSoft, color: colors.text, flexShrink: 1 },
  exTime: { fontSize: 12, color: colors.primary, backgroundColor: colors.primarySoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden', marginLeft: 8 },
  exText: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
  circleArea: { height: CIRCLE + 40, alignItems: 'center', justifyContent: 'center', marginVertical: spacing.md },
  circleOuter: { position: 'absolute', width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, backgroundColor: colors.primarySoft, borderWidth: 2, borderColor: colors.primary },
  circleCenter: { alignItems: 'center' },
  phase: { fontSize: 22, fontWeight: '700', color: colors.primary },
  count: { fontSize: 40, fontWeight: '300', color: colors.text, marginTop: 4 },
  rounds: { textAlign: 'center', color: colors.muted, marginBottom: spacing.md },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 15, alignItems: 'center' },
  buttonSecondary: { backgroundColor: colors.primarySoft },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  buttonTextSecondary: { color: colors.primary },
  progress: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotDone: { backgroundColor: colors.primary },
  dotActive: { width: 22, backgroundColor: colors.primary },
  stepBody: { alignItems: 'center', paddingVertical: spacing.xl, minHeight: 220, justifyContent: 'center' },
  big: { fontSize: 64, fontWeight: '800', color: colors.primary },
  stepTitle: { fontSize: 20, fontWeight: '700', color: colors.text, textAlign: 'center', marginTop: spacing.sm },
  stepText: { fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 22 },
  row: { flexDirection: 'row' },
  gap: { width: spacing.sm },
  lengths: { justifyContent: 'center', gap: spacing.sm, marginVertical: spacing.lg },
  length: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background },
  lengthOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  lengthText: { fontSize: 15, color: colors.text, fontWeight: '600' },
  lengthTextOn: { color: colors.onPrimary },
  meterTrack: { height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: 'hidden' },
  meterFill: { height: '100%', backgroundColor: colors.primary },
  timeLeft: { textAlign: 'center', color: colors.muted, marginTop: spacing.sm, fontVariant: ['tabular-nums'] },
  prompt: { fontSize: 20, lineHeight: 30, color: colors.text, textAlign: 'center', fontWeight: '500' },
  back: { alignSelf: 'center', padding: spacing.sm, marginTop: spacing.sm },
  backText: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.lg, lineHeight: 18 },
});
