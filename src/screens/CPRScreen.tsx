import React, { useEffect, useRef, useState } from 'react';
import { Animated, Linking, Pressable, ScrollView, StyleSheet, Switch, Text, Vibration, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { callHelpline } from '../components/HelplineList';
import { openMapSearch } from '../components/CrisisContent';
import NearbyAeds from '../components/NearbyAeds';
import CprVoiceGuide from '../components/CprVoiceGuide';
import { useAuth } from '../auth/AuthContext';
import {
  AED_MAP_QUERY,
  AED_REGISTRY_URL,
  AED_TIPS,
  AED_URGENT,
  CPR_BPM,
  CPR_GUIDES,
  CPR_LINKS,
  CPR_QUIZ,
  PASS_RATIO,
  bpmFromTaps,
  tempoFeedback,
} from '../data/cpr';
import { type Colors, radius, spacing, signal, fonts } from '../theme';
import { useStyles } from '../ThemeContext';

type Tab = 'guides' | 'videos' | 'practice' | 'test' | 'aed' | 'voice';

const TABS: [Tab, string][] = [
  ['guides', 'Guider'],
  ['videos', 'Videor'],
  ['practice', 'Öva'],
  ['test', 'Testa dig'],
];

export default function CPRScreen() {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>('guides');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Pressable
        onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
        style={({ pressed }) => [styles.urgent, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring 112 vid hjärtstopp"
      >
        <Text style={styles.urgentText}>Händer det nu? Ring 112</Text>
        <Text style={styles.urgentSub}>Larmoperatören guidar dig genom HLR</Text>
      </Pressable>

      <Pressable
        onPress={() => setTab('voice')}
        style={({ pressed }) => [styles.aedButton, styles.voiceButton, tab === 'voice' && styles.aedButtonOn, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityState={{ selected: tab === 'voice' }}
        accessibilityLabel="Röstguide för HLR"
      >
        <Text style={styles.aedIcon}>🔊</Text>
        <View style={styles.flex}>
          <Text style={[styles.aedButtonText, styles.onPrimaryText]}>Röstguide – HLR med röst</Text>
          <Text style={[styles.aedButtonSub, styles.onPrimaryText]}>Räknar trycken, säger till om inblåsningar och byten</Text>
        </View>
        <Text style={[styles.aedChevron, styles.onPrimaryText]}>›</Text>
      </Pressable>

      <Pressable
        onPress={() => setTab('aed')}
        style={({ pressed }) => [styles.aedButton, tab === 'aed' && styles.aedButtonOn, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityState={{ selected: tab === 'aed' }}
        accessibilityLabel="Hitta närmaste hjärtstartare"
      >
        <Text style={styles.aedIcon}>⚡</Text>
        <View style={styles.flex}>
          <Text style={styles.aedButtonText}>Hitta närmaste hjärtstartare</Text>
          <Text style={styles.aedButtonSub}>Närmast dig, navigering och vad du gör först</Text>
        </View>
        <Text style={styles.aedChevron}>›</Text>
      </Pressable>

      <View style={styles.tabs} accessibilityRole="tablist">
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
      </View>

      {tab === 'guides' && <Guides />}
      {tab === 'videos' && <Links />}
      {tab === 'practice' && <Practice />}
      {tab === 'test' && <KnowledgeTest />}
      {tab === 'aed' && <FindAed />}
      {tab === 'voice' && <CprVoiceGuide />}

      <Text style={styles.footer}>
        Appen ersätter inte en HLR-utbildning. Hitta en kurs med certifierad instruktör via HLR-rådet.
      </Text>
    </ScrollView>
  );
}

function Guides() {
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState<number | null>(0);
  return (
    <>
      {CPR_GUIDES.map((g, i) => {
        const isOpen = open === i;
        return (
          <View key={g.title} style={styles.card}>
            <Pressable onPress={() => setOpen(isOpen ? null : i)} style={styles.head} accessibilityRole="button" accessibilityState={{ expanded: isOpen }}>
              <Text style={styles.emoji}>{g.emoji}</Text>
              <Text style={[styles.cardTitle, styles.flex]}>{g.title}</Text>
              <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
            </Pressable>
            {isOpen && (
              <>
                {g.steps.map((s, k) => (
                  <View key={s} style={styles.step}>
                    <View style={styles.stepNo}>
                      <Text style={styles.stepNoText}>{String(k + 1)}</Text>
                    </View>
                    <Text style={styles.stepText}>{s}</Text>
                  </View>
                ))}
                {g.note && <Text style={styles.note}>{g.note}</Text>}
              </>
            )}
          </View>
        );
      })}
    </>
  );
}

function Links() {
  const styles = useStyles(makeStyles);
  return (
    <>
      <Text style={styles.intro}>Filmer, kurser och hjärtstartare – från källor du kan lita på.</Text>
      {CPR_LINKS.map((v) => (
        <Pressable
          key={v.title}
          onPress={() => Linking.openURL(v.url)}
          style={({ pressed }) => [styles.card, styles.head, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel={`Öppna ${v.title}`}
        >
          <Text style={styles.emoji}>▶️</Text>
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>{v.title}</Text>
            <Text style={styles.meta}>{v.source}</Text>
            <Text style={styles.cardText}>{v.text}</Text>
          </View>
          <Text style={styles.chevron}>↗</Text>
        </Pressable>
      ))}
    </>
  );
}

// ---- Hitta hjärtstartare -----------------------------------------------------------
function FindAed() {
  const styles = useStyles(makeStyles);
  return (
    <>
      <View style={[styles.card, styles.aedUrgentCard]}>
        <Text style={styles.cardTitle}>Har någon fått hjärtstopp?</Text>
        {AED_URGENT.map((t, k) => (
          <View key={t} style={styles.step}>
            <View style={styles.stepNo}>
              <Text style={styles.stepNoText}>{String(k + 1)}</Text>
            </View>
            <Text style={styles.stepText}>{t}</Text>
          </View>
        ))}
      </View>

      <NearbyAeds />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Fler sätt att hitta</Text>
        <Text style={styles.cardText}>
          Hjärtstartarregistret visar registrerade hjärtstartare i hela Sverige och var de sitter.
        </Text>
        <Pressable
          onPress={() => Linking.openURL(AED_REGISTRY_URL)}
          style={({ pressed }) => [styles.button, styles.buttonAed, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel="Öppna kartan i Hjärtstartarregistret"
        >
          <Text style={[styles.buttonText, styles.onGreenText]}>Öppna Hjärtstartarregistret ↗</Text>
        </Pressable>
        <Pressable
          onPress={() => openMapSearch(AED_MAP_QUERY)}
          style={({ pressed }) => [styles.button, styles.buttonSoft, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Sök hjärtstartare i kartappen"
        >
          <Text style={styles.buttonSoftText}>Sök i kartappen</Text>
        </Pressable>
        <Text style={styles.note}>
          Kartappen kan sakna hjärtstartare som finns i registret. Lita på registret i första hand.
        </Text>
      </View>

      {AED_TIPS.map((t) => (
        <View key={t.title} style={[styles.card, styles.head]}>
          <Text style={styles.emoji}>{t.emoji}</Text>
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>{t.title}</Text>
            <Text style={styles.cardText}>{t.text}</Text>
          </View>
        </View>
      ))}
    </>
  );
}

// ---- Övningsläge ----------------------------------------------------------------
const BEAT_MS = Math.round(60000 / CPR_BPM);
const BREATH_BEATS = 8; // ungefär 4 sekunder för 2 inblåsningar

function Practice() {
  const styles = useStyles(makeStyles);
  const [running, setRunning] = useState(false);
  const [onlyCompressions, setOnlyCompressions] = useState(false);
  const [vibrate, setVibrate] = useState(false);
  const [count, setCount] = useState(0);
  const [breathing, setBreathing] = useState(false);
  const [cycles, setCycles] = useState(0);
  const [taps, setTaps] = useState<number[]>([]);
  const pulse = useRef(new Animated.Value(1)).current;
  const state = useRef({ count: 0, breathLeft: 0 });

  useEffect(() => {
    if (!running) return;
    state.current = { count: 0, breathLeft: 0 };
    setCount(0);
    setBreathing(false);
    const t = setInterval(() => {
      const s = state.current;
      if (s.breathLeft > 0) {
        s.breathLeft -= 1;
        if (s.breathLeft === 0) {
          setBreathing(false);
          s.count = 0;
          setCount(0);
        }
        return;
      }
      s.count += 1;
      setCount(s.count);
      if (vibrate) Vibration.vibrate(40);
      pulse.setValue(0.85);
      Animated.timing(pulse, { toValue: 1, duration: BEAT_MS * 0.8, useNativeDriver: true }).start();
      if (s.count >= 30 && !onlyCompressions) {
        s.breathLeft = BREATH_BEATS;
        setBreathing(true);
        setCycles((c) => c + 1);
      } else if (s.count >= 30) {
        s.count = 0;
        setCycles((c) => c + 1);
      }
    }, BEAT_MS);
    return () => clearInterval(t);
  }, [running, onlyCompressions, vibrate, pulse]);

  const bpm = bpmFromTaps(taps);

  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Takthållare</Text>
        <Text style={styles.cardText}>
          {`Följ cirkeln och tryck i takt – ${CPR_BPM} tryck per minut. Öva på en kudde eller dockans bröst, aldrig på en person som andas.`}
        </Text>
        <View style={styles.settings}>
          <View style={styles.setting}>
            <Text style={styles.settingText}>Bara tryck (inga inblåsningar)</Text>
            <Switch value={onlyCompressions} onValueChange={setOnlyCompressions} accessibilityLabel="Bara tryck" />
          </View>
          <View style={styles.setting}>
            <Text style={styles.settingText}>Vibrera i takt</Text>
            <Switch value={vibrate} onValueChange={setVibrate} accessibilityLabel="Vibrera i takt" />
          </View>
        </View>

        <View style={styles.circleArea}>
          <Animated.View style={[styles.circle, breathing && styles.circleBreath, { transform: [{ scale: pulse }] }]}>
            <Text style={styles.circleBig}>{breathing ? '🌬️' : running ? String(count) : '❤️'}</Text>
            <Text style={styles.circleSmall}>{breathing ? 'Ge 2 inblåsningar' : running ? 'av 30' : 'Redo'}</Text>
          </Animated.View>
        </View>
        {cycles > 0 && <Text style={styles.cycles}>{`${cycles} ${cycles === 1 ? 'omgång' : 'omgångar'} klara`}</Text>}

        <Pressable
          onPress={() => {
            setRunning((r) => !r);
            setCycles(0);
          }}
          style={({ pressed }) => [styles.button, running && styles.buttonSoft, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={running ? styles.buttonSoftText : styles.buttonText}>{running ? 'Stoppa' : 'Starta takthållaren'}</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Testa din takt</Text>
        <Text style={styles.cardText}>Tryck på knappen i den takt du skulle trycka på bröstet. Appen räknar ut din takt.</Text>
        <Pressable
          onPress={() => setTaps((t) => [...t.slice(-15), Date.now()])}
          style={({ pressed }) => [styles.tapPad, pressed && styles.tapPadPressed]}
          accessibilityRole="button"
          accessibilityLabel="Tryck i takt"
        >
          <Text style={styles.tapText}>Tryck här</Text>
        </Pressable>
        <Text style={[styles.tempo, bpm !== null && bpm >= 100 && bpm <= 120 && styles.tempoGood]}>{tempoFeedback(bpm)}</Text>
        {taps.length > 0 && (
          <Pressable onPress={() => setTaps([])} style={styles.reset} accessibilityRole="button">
            <Text style={styles.resetText}>Börja om</Text>
          </Pressable>
        )}
      </View>
    </>
  );
}

// ---- Kunskapstest -------------------------------------------------------------------
type Result = { score: number; total: number; dateMs: number };

function KnowledgeTest() {
  const styles = useStyles(makeStyles);
  const { user } = useAuth();
  const key = user ? `cprTest:${user.uid}` : null;
  const [best, setBest] = useState<Result | null>(null);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!key) return;
    AsyncStorage.getItem(key)
      .then((raw) => raw && setBest(JSON.parse(raw)))
      .catch(() => {});
  }, [key]);

  const finished = started && i >= CPR_QUIZ.length;
  const passed = (s: number) => s / CPR_QUIZ.length >= PASS_RATIO;

  useEffect(() => {
    if (!finished || !key) return;
    if (passed(score) && (!best || score >= best.score)) {
      const r = { score, total: CPR_QUIZ.length, dateMs: Date.now() };
      setBest(r);
      AsyncStorage.setItem(key, JSON.stringify(r)).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const badge = best && (
    <View style={styles.badge}>
      <Text style={styles.badgeEmoji}>🏅</Text>
      <View style={styles.flex}>
        <Text style={styles.badgeTitle}>HLR-kunskap: Klarat!</Text>
        <Text style={styles.badgeText}>
          {`${best.score} av ${best.total} rätt · ${new Date(best.dateMs).toLocaleDateString('sv-SE')}`}
        </Text>
      </View>
    </View>
  );

  const disclaimer = (
    <>
      <Text style={styles.note}>
        Detta är ett kunskapstest i appen – inte ett officiellt HLR-intyg. Ett giltigt intyg får du efter en kurs med
        certifierad instruktör.
      </Text>
      <Pressable onPress={() => Linking.openURL('https://www.hlr.nu')} style={styles.reset} accessibilityRole="link">
        <Text style={styles.linkText}>Hitta en HLR-kurs ↗</Text>
      </Pressable>
    </>
  );

  if (!started) {
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Kunskapstest i HLR</Text>
        <Text style={styles.cardText}>{`${CPR_QUIZ.length} frågor. Klarar du minst ${Math.round(PASS_RATIO * 100)} % får du ett märke.`}</Text>
        {badge}
        <Pressable onPress={() => { setStarted(true); setI(0); setScore(0); setChoice(null); }} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonText}>{best ? 'Gör testet igen' : 'Starta testet'}</Text>
        </Pressable>
        {disclaimer}
      </View>
    );
  }

  if (finished) {
    const ok = passed(score);
    return (
      <View style={styles.card}>
        <Text style={styles.bigEmoji}>{ok ? '🏅' : '📘'}</Text>
        <Text style={[styles.cardTitle, styles.center]}>{`${score} av ${CPR_QUIZ.length} rätt`}</Text>
        <Text style={[styles.cardText, styles.center]}>
          {ok ? 'Bra jobbat! Du har koll på grunderna i HLR.' : 'Nästan! Läs guiderna och försök igen – varje gång gör dig säkrare.'}
        </Text>
        {ok && badge}
        <Pressable onPress={() => setStarted(false)} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonText}>Klar</Text>
        </Pressable>
        {disclaimer}
      </View>
    );
  }

  const q = CPR_QUIZ[i];
  return (
    <View style={styles.card}>
      <Text style={styles.meta}>{`Fråga ${i + 1} av ${CPR_QUIZ.length}`}</Text>
      <Text style={styles.question}>{q.q}</Text>
      {q.options.map((o, k) => {
        const reveal = choice !== null;
        const right = k === q.answer;
        return (
          <Pressable
            key={o}
            onPress={() => {
              if (choice !== null) return;
              setChoice(k);
              if (right) setScore((s) => s + 1);
            }}
            style={[styles.option, reveal && right && styles.optionRight, reveal && choice === k && !right && styles.optionWrong]}
            accessibilityRole="radio"
            accessibilityState={{ selected: choice === k }}
            accessibilityLabel={o}
          >
            <Text style={styles.optionText}>{`${reveal && right ? '✓ ' : ''}${o}`}</Text>
          </Pressable>
        );
      })}
      {choice !== null && (
        <Pressable onPress={() => { setI(i + 1); setChoice(null); }} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonText}>{i === CPR_QUIZ.length - 1 ? 'Se resultat' : 'Nästa fråga'}</Text>
        </Pressable>
      )}
    </View>
  );
}

const CIRCLE = 190;
const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  urgent: { backgroundColor: colors.danger, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', marginBottom: spacing.md },
  urgentText: { color: colors.onDanger, fontSize: 18, fontWeight: '800' },
  urgentSub: { color: colors.onDanger, fontSize: 13, marginTop: 2 },
  aedButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.successBg, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md, borderWidth: 2, borderColor: colors.success },
  aedButtonOn: { borderColor: colors.text },
  voiceButton: { backgroundColor: colors.primary, borderColor: colors.primary },
  aedIcon: { fontSize: 26, width: 40, textAlign: 'center' },
  aedButtonText: { color: colors.onSuccess, fontSize: 17, fontWeight: '800' },
  onPrimaryText: { color: colors.onPrimary },
  onGreenText: { color: colors.onSuccess },
  aedButtonSub: { color: colors.onSuccess, fontSize: 13, marginTop: 2 },
  aedChevron: { color: colors.onSuccess, fontSize: 28, marginLeft: spacing.sm },
  aedUrgentCard: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  buttonAed: { backgroundColor: colors.successBg },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
  tabTextOn: { color: colors.text },
  intro: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.dangerLine },
  head: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 24, width: 40 },
  cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 20 },
  meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  step: { flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.md },
  stepNo: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.dangerSoft, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md, marginTop: 1 },
  stepNoText: { color: colors.dangerText, fontWeight: '800', fontSize: 13 },
  stepText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22 },
  note: { fontSize: 13, color: colors.muted, marginTop: spacing.md, lineHeight: 19, fontStyle: 'italic' },
  pressed: { opacity: 0.7 },
  settings: { marginTop: spacing.md },
  setting: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  settingText: { fontSize: 15, color: colors.text, flex: 1 },
  circleArea: { alignItems: 'center', justifyContent: 'center', height: CIRCLE + 30, marginTop: spacing.md },
  circle: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center' },
  circleBreath: { backgroundColor: signal.blue },
  circleBig: { fontSize: 56, fontWeight: '800', color: signal.onSignal, fontVariant: ['tabular-nums'] },
  circleSmall: { fontSize: 15, color: signal.onSignal, fontWeight: '600', marginTop: 2 },
  cycles: { textAlign: 'center', color: colors.muted, marginBottom: spacing.sm },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 15, alignItems: 'center', marginTop: spacing.md },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  buttonSoft: { backgroundColor: colors.primarySoft },
  buttonSoftText: { color: colors.primary, fontSize: 16, fontWeight: '700' },
  tapPad: { marginTop: spacing.lg, height: 120, borderRadius: radius.lg, backgroundColor: colors.dangerSoft, borderWidth: 2, borderColor: colors.danger, alignItems: 'center', justifyContent: 'center' },
  tapPadPressed: { opacity: 0.6 },
  tapText: { fontSize: 20, fontWeight: '800', color: colors.dangerText },
  tempo: { fontSize: 17, fontWeight: '700', color: colors.text, textAlign: 'center', marginTop: spacing.md },
  tempoGood: { color: colors.success },
  reset: { alignSelf: 'center', padding: spacing.sm, marginTop: spacing.sm },
  resetText: { color: colors.muted },
  linkText: { color: colors.primary, fontWeight: '700' },
  question: { fontSize: 17, fontWeight: '700', color: colors.text, lineHeight: 24, marginTop: spacing.sm, marginBottom: spacing.md },
  option: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, marginBottom: spacing.sm },
  optionRight: { borderColor: colors.success, backgroundColor: colors.successSoft },
  optionWrong: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  optionText: { fontSize: 15, color: colors.text, lineHeight: 21 },
  bigEmoji: { fontSize: 52, textAlign: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md, borderWidth: 1, borderColor: colors.border },
  badgeEmoji: { fontSize: 34, marginRight: spacing.md },
  badgeTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  badgeText: { fontSize: 13, color: colors.muted, marginTop: 2 },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
});
