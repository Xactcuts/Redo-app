import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Switch, Text, Vibration, View } from 'react-native';
import { useKeepAwake } from '@sayem314/react-native-keep-awake';
import { callHelpline } from './HelplineList';
import {
  AED_SPEECH,
  BEAT_MS,
  BREATHING_SPEECH,
  RESUME_SPEECH,
  compressionsFor,
  elapsedSeconds,
  formatClock,
  initialState,
  introSteps,
  secondsToSwitch,
  startSpeech,
  step,
  type VoiceConfig,
  type VoiceMode,
  type VoiceState,
} from '../data/cprVoice';
import { CountPlayer, OUTPUT_LEAD_S } from '../utils/countVoice';
import { ensureAudible, openVoiceInstaller, testVoice, useSpeaker, useSwedishVoice, type VoiceTest } from '../utils/speech';
import { type Colors, radius, spacing, signal, fonts } from '../theme';
import { useStyles } from '../ThemeContext';

type Stage = 'setup' | 'intro' | 'running' | 'paused' | 'aed' | 'done';

export default function CprVoiceGuide() {
  const styles = useStyles(makeStyles);
  useKeepAwake(); // skärmen får inte släckas mitt i HLR
  const voice = useSwedishVoice();
  const [mode, setMode] = useState<VoiceMode>('adult');
  const [handsOnly, setHandsOnly] = useState(false);
  const [team, setTeam] = useState(false);
  const [vibrate, setVibrate] = useState(false);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  mutedRef.current = muted;
  const [stage, setStage] = useState<Stage>('setup');
  const [introIndex, setIntroIndex] = useState(0);
  const [view, setView] = useState<VoiceState>(initialState());
  const state = useRef<VoiceState>(initialState());
  const pulse = useRef(new Animated.Value(1)).current;
  const { say, stop } = useSpeaker(!muted);
  const [test, setTest] = useState<VoiceTest | 'testing' | null>(null);
  const restoreVolume = useRef<(() => void) | null>(null);

  // Rösten måste höras: höj mediavolymen om den är låg, och återställ när guiden stängs.
  const audible = async () => {
    if (!restoreVolume.current) restoreVolume.current = await ensureAudible();
  };
  useEffect(() => () => restoreVolume.current?.(), []);

  // Räkneorden spelas in en gång och spelas sedan upp exakt i takt (Android).
  const counter = useRef(new CountPlayer()).current;
  useEffect(() => {
    counter.prepare();
    return () => {
      counter.close();
    };
  }, [counter]);

  const runTest = async () => {
    setTest('testing');
    await audible();
    setTest(await testVoice());
  };

  const config: VoiceConfig = { mode, handsOnly, team };
  const configRef = useRef(config);
  configRef.current = config;
  const steps = introSteps(mode);

  // Takten: ett slag var 545:e millisekund medan guiden är igång.
  useEffect(() => {
    if (stage !== 'running') return;
    const t = setInterval(() => {
      const { state: next, say: line } = step(state.current, configRef.current);
      state.current = next;
      setView(next);
      if (line) {
        // Räkneord: färdiginspelat ljud om det finns – annars talsyntes.
        const isCount = !line.priority && next.phase === 'compress';
        if (isCount && counter.ready) {
          if (!mutedRef.current && !counter.isScheduled(next.count)) counter.play(next.count);
        } else {
          say(line.text, line.priority);
        }
      }
      // Lägg nästa räkneord i ljudets klocka redan nu, så att det hörs exakt på nästa tryck.
      if (counter.ready && !mutedRef.current) {
        const peek = step(next, configRef.current);
        if (peek.say && !peek.say.priority && peek.state.phase === 'compress') {
          counter.schedule(peek.state.count, BEAT_MS / 1000 - OUTPUT_LEAD_S);
        }
      }
      if (next.phase === 'compress') {
        if (vibrate) Vibration.vibrate(40);
        pulse.setValue(0.85);
        Animated.timing(pulse, { toValue: 1, duration: BEAT_MS * 0.8, useNativeDriver: true }).start();
      }
    }, BEAT_MS);
    return () => clearInterval(t);
  }, [stage, vibrate, say, pulse, counter]);

  const begin = (skipIntro: boolean) => {
    audible();
    if (skipIntro) {
      startCpr();
      return;
    }
    setIntroIndex(0);
    setStage('intro');
    say(steps[0].speak, true);
  };

  const nextIntro = () => {
    const i = introIndex + 1;
    if (i < steps.length) {
      setIntroIndex(i);
      say(steps[i].speak, true);
    } else {
      startCpr();
    }
  };

  const startCpr = () => {
    state.current = initialState();
    setView(state.current);
    setStage('running');
    say(startSpeech(configRef.current), true);
  };

  const pause = () => {
    setStage('paused');
    counter.cancel();
    stop();
  };
  const resume = () => {
    // Fortsätt med ett nytt varv tryck efter en kort inledning.
    state.current = { ...state.current, phase: 'lead', beatsLeft: 4, count: 0 };
    setView(state.current);
    setStage('running');
    say(RESUME_SPEECH, true);
  };
  const aed = () => {
    setStage('aed');
    counter.cancel();
    say(AED_SPEECH, true);
  };
  const breathing = () => {
    setStage('done');
    counter.cancel();
    say(BREATHING_SPEECH, true);
  };
  const end = () => {
    counter.cancel();
    stop();
    setStage('setup');
  };

  const voiceWarning = voice === false && (
    <View style={styles.warning}>
      <Text style={styles.warningTitle}>Svensk röst saknas</Text>
      <Text style={styles.warningText}>
        Telefonen har ingen svensk röst installerad, så rösten kan låta fel eller tystna. Guiden visar ändå allt på
        skärmen.
      </Text>
      {Platform.OS === 'android' && (
        <Pressable onPress={openVoiceInstaller} style={styles.linkButton} accessibilityRole="button">
          <Text style={styles.linkText}>Installera svensk röst ›</Text>
        </Pressable>
      )}
    </View>
  );

  // ---- Inställningar --------------------------------------------------------------------
  if (stage === 'setup') {
    return (
      <>
        <View style={styles.card}>
          <Text style={styles.title}>🔊 Röstguide</Text>
          <Text style={styles.text}>
            En röst talar om vad du ska göra, räknar trycken högt och säger till när det är dags för inblåsningar – och när
            det är dags att byta om ni är flera.
          </Text>
          {voiceWarning}

          <Pressable
            onPress={runTest}
            disabled={test === 'testing'}
            style={({ pressed }) => [styles.testButton, (pressed || test === 'testing') && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Testa rösten"
          >
            <Text style={styles.linkText}>{test === 'testing' ? 'Testar …' : '🔈 Testa rösten'}</Text>
          </Pressable>
          {test === 'started' && (
            <Text style={styles.small}>
              Rösten startade. Hör du den inte – höj mediavolymen med volymknapparna medan rösten talar, och kontrollera att telefonen inte är kopplad till hörlurar eller bil via Bluetooth.
            </Text>
          )}
          {(test === 'error' || test === 'silent') && (
            <View style={styles.warning}>
              <Text style={styles.warningTitle}>Telefonen kunde inte tala</Text>
              <Text style={styles.warningText}>
                Talmotorn startade inte. Kontrollera i telefonens inställningar under Text till tal att svenska är vald och nedladdad, gärna med Googles talmotor. Guiden visar ändå allt på skärmen.
              </Text>
              {Platform.OS === 'android' && (
                <Pressable onPress={openVoiceInstaller} style={styles.linkButton} accessibilityRole="button">
                  <Text style={styles.linkText}>Installera svensk röst ›</Text>
                </Pressable>
              )}
            </View>
          )}

          <Text style={styles.label}>Vem behöver hjälp?</Text>
          <View style={styles.choice} accessibilityRole="radiogroup">
            {([['adult', '🧑 Vuxen'], ['child', '🧒 Barn (0–18 år)']] as const).map(([m, label]) => (
              <Pressable
                key={m}
                onPress={() => setMode(m)}
                style={[styles.choiceItem, mode === m && styles.choiceOn]}
                accessibilityRole="radio"
                accessibilityState={{ selected: mode === m }}
              >
                <Text style={[styles.choiceText, mode === m && styles.choiceTextOn]}>{label}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.small}>
            {mode === 'adult' ? 'Vuxen: 30 tryck och 2 inblåsningar.' : 'Barn: 5 inblåsningar först, sedan 15 tryck och 2 inblåsningar.'}
          </Text>

          <Setting label="Bara tryck (inga inblåsningar)" value={handsOnly} onChange={setHandsOnly} />
          {mode === 'child' && handsOnly && (
            <Text style={styles.small}>Barn behöver inblåsningar om du kan ge dem. Bara tryck är bättre än ingenting.</Text>
          )}
          <Setting label="Vi är flera som turas om" sub="Rösten säger till när det är dags att byta, varannan minut" value={team} onChange={setTeam} />
          <Setting label="Vibrera i takt" value={vibrate} onChange={setVibrate} />

          <Pressable
            onPress={() => begin(false)}
            style={({ pressed }) => [styles.bigButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Starta röstguiden"
          >
            <Text style={styles.bigButtonText}>Starta röstguiden</Text>
          </Pressable>
          <Pressable onPress={() => begin(true)} style={styles.linkButton} accessibilityRole="button" accessibilityLabel="Gå direkt till tryck">
            <Text style={styles.linkText}>Har du redan ringt 112? Gå direkt till tryck ›</Text>
          </Pressable>
        </View>
        <Text style={styles.note}>
          Larmoperatören på 112 guidar dig också. Har ni flera telefoner kan en ringa 112 medan röstguiden går på en annan.
          Skärmen hålls tänd medan guiden är öppen.
        </Text>
      </>
    );
  }

  // ---- Inledande steg -------------------------------------------------------------------
  if (stage === 'intro') {
    const s = steps[introIndex];
    return (
      <View style={styles.card}>
        <Text style={styles.meta}>{`STEG ${introIndex + 1} AV ${steps.length + 1}`}</Text>
        <Text style={styles.introTitle}>{s.title}</Text>
        <Text style={styles.introText}>{s.text}</Text>
        {s.id === 'call' && (
          <Pressable
            onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
            style={({ pressed }) => [styles.bigButton, styles.danger, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Ring 112"
          >
            <Text style={[styles.bigButtonText, styles.onRed]}>Ring 112</Text>
          </Pressable>
        )}
        <Pressable
          onPress={nextIntro}
          style={({ pressed }) => [styles.bigButton, s.id === 'airway' && styles.danger, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={s.next}
        >
          <Text style={[styles.bigButtonText, s.id === 'airway' && styles.onRed]}>{s.next}</Text>
        </Pressable>
        <Pressable onPress={() => say(s.speak, true)} style={styles.linkButton} accessibilityRole="button">
          <Text style={styles.linkText}>🔁 Säg igen</Text>
        </Pressable>
        <Pressable onPress={end} style={styles.linkButton} accessibilityRole="button">
          <Text style={styles.mutedText}>Avbryt</Text>
        </Pressable>
      </View>
    );
  }

  // ---- Efter HLR ---------------------------------------------------------------------------
  if (stage === 'done') {
    return (
      <View style={styles.card}>
        <Text style={styles.introTitle}>Personen andas</Text>
        <Text style={styles.introText}>{BREATHING_SPEECH}</Text>
        <Pressable onPress={resume} style={({ pressed }) => [styles.bigButton, styles.danger, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={[styles.bigButtonText, styles.onRed]}>Andas inte normalt – fortsätt HLR</Text>
        </Pressable>
        <Pressable onPress={end} style={styles.linkButton} accessibilityRole="button">
          <Text style={styles.mutedText}>Avsluta röstguiden</Text>
        </Pressable>
      </View>
    );
  }

  // ---- HLR pågår -------------------------------------------------------------------------
  const max = compressionsFor(config);
  const toSwitch = secondsToSwitch(view, config);
  const breathPhase = view.phase === 'breaths';
  const bigText =
    stage === 'aed' ? '⚡' : view.phase === 'compress' ? String(view.count) : breathPhase ? '🌬️' : view.phase === 'switch' ? '🔄' : '❤️';
  const smallText =
    stage === 'aed'
      ? 'Följ hjärtstartaren'
      : stage === 'paused'
        ? 'Pausad'
        : view.phase === 'compress'
          ? `av ${max}`
          : breathPhase
            ? view.cycles === 0
              ? 'Ge 5 inblåsningar'
              : 'Ge 2 inblåsningar'
            : view.phase === 'switch'
              ? 'Byt person'
              : 'Gör dig redo';

  return (
    <View style={styles.card}>
      <View style={styles.statusRow}>
        <Text style={styles.status}>{`⏱ ${formatClock(elapsedSeconds(view))}`}</Text>
        <Text style={styles.status}>{`${view.cycles} ${view.cycles === 1 ? 'omgång' : 'omgångar'}`}</Text>
        {toSwitch !== null && <Text style={styles.status}>{`Byte om ${formatClock(toSwitch)}`}</Text>}
      </View>

      <View style={styles.circleArea}>
        <Animated.View
          style={[
            styles.circle,
            breathPhase && styles.circleBreath,
            view.phase === 'switch' && styles.circleSwitch,
            stage === 'aed' && styles.circleAed,
            { transform: [{ scale: pulse }] },
          ]}
          accessibilityLiveRegion="polite"
          accessibilityLabel={`${bigText} ${smallText}`}
        >
          <Text style={styles.circleBig}>{bigText}</Text>
          <Text style={styles.circleSmall}>{smallText}</Text>
        </Animated.View>
      </View>

      {stage === 'aed' ? (
        <>
          <Text style={styles.introText}>{AED_SPEECH}</Text>
          <Pressable onPress={resume} style={({ pressed }) => [styles.bigButton, styles.danger, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={[styles.bigButtonText, styles.onRed]}>Fortsätt HLR</Text>
          </Pressable>
        </>
      ) : (
        <>
          {stage === 'running' ? (
            <Pressable onPress={pause} style={({ pressed }) => [styles.bigButton, styles.soft, pressed && styles.pressed]} accessibilityRole="button">
              <Text style={styles.softText}>Pausa</Text>
            </Pressable>
          ) : (
            <Pressable onPress={resume} style={({ pressed }) => [styles.bigButton, styles.danger, pressed && styles.pressed]} accessibilityRole="button">
              <Text style={[styles.bigButtonText, styles.onRed]}>Fortsätt HLR</Text>
            </Pressable>
          )}
          <Pressable
            onPress={aed}
            style={({ pressed }) => [styles.bigButton, styles.aed, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Hjärtstartaren är här"
          >
            <Text style={[styles.bigButtonText, styles.onRed]}>⚡ Hjärtstartaren är här</Text>
          </Pressable>
          <Pressable onPress={breathing} style={({ pressed }) => [styles.bigButton, styles.soft, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={styles.softText}>Personen andas normalt</Text>
          </Pressable>
        </>
      )}

      <View style={styles.bottomRow}>
        <Pressable onPress={() => {
            counter.cancel();
            setMuted((m) => !m);
          }} style={styles.linkButton} accessibilityRole="button" accessibilityLabel={muted ? 'Slå på rösten' : 'Stäng av rösten'}>
          <Text style={styles.linkText}>{muted ? '🔇 Rösten av' : '🔊 Rösten på'}</Text>
        </Pressable>
        <Pressable onPress={end} style={styles.linkButton} accessibilityRole="button">
          <Text style={styles.mutedText}>Avsluta</Text>
        </Pressable>
      </View>
      <Text style={styles.small}>Fortsätt tills ambulansen tar över eller personen börjar andas normalt.</Text>
    </View>
  );
}

function Setting({ label, sub, value, onChange }: { label: string; sub?: string; value: boolean; onChange: (v: boolean) => void }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.setting}>
      <View style={styles.flex}>
        <Text style={styles.settingText}>{label}</Text>
        {sub && <Text style={styles.small}>{sub}</Text>}
      </View>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={label} />
    </View>
  );
}

const CIRCLE = 210;
const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  title: { fontSize: 19, fontWeight: '800', color: colors.text },
  text: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 21 },
  label: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.lg, fontFamily: fonts.label },
  choice: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  choiceItem: { flex: 1, borderWidth: 2, borderColor: colors.border, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center' },
  choiceOn: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  choiceText: { fontSize: 15, fontWeight: '700', color: colors.text },
  choiceTextOn: { color: colors.dangerText },
  small: { fontSize: 12, color: colors.muted, marginTop: 4, lineHeight: 17 },
  setting: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, marginTop: spacing.sm },
  settingText: { fontSize: 15, color: colors.text },
  bigButton: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 16, alignItems: 'center', marginTop: spacing.md },
  // Vit text på röda och gröna knappar (klarar 4,5:1 i båda teman).
  onRed: { color: colors.onDanger },
  bigButtonText: { color: colors.onPrimary, fontSize: 17, fontWeight: '800' },
  danger: { backgroundColor: colors.danger },
  aed: { backgroundColor: colors.successBg },
  soft: { backgroundColor: colors.primarySoft },
  softText: { color: colors.primary, fontSize: 17, fontWeight: '800' },
  testButton: { alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.primary, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14, marginTop: spacing.md },
  linkButton: { alignSelf: 'center', padding: spacing.sm, marginTop: spacing.sm },
  linkText: { color: colors.primary, fontWeight: '700' },
  mutedText: { color: colors.muted },
  note: { fontSize: 13, color: colors.muted, lineHeight: 19, fontStyle: 'italic', marginBottom: spacing.md },
  meta: { fontSize: 12, color: colors.dangerText, fontWeight: '800', letterSpacing: 1 },
  introTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: spacing.sm },
  introText: { fontSize: 17, color: colors.text, lineHeight: 25, marginTop: spacing.sm },
  warning: { backgroundColor: colors.accentSoft, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md },
  warningTitle: { fontSize: 14, fontWeight: '800', color: colors.text },
  warningText: { fontSize: 13, color: colors.text, marginTop: 4, lineHeight: 19 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between' },
  status: { fontSize: 14, fontWeight: '700', color: colors.muted, fontVariant: ['tabular-nums'] },
  circleArea: { alignItems: 'center', justifyContent: 'center', height: CIRCLE + 30, marginTop: spacing.sm },
  circle: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center' },
  circleBreath: { backgroundColor: signal.blue },
  circleSwitch: { backgroundColor: signal.amber },
  circleAed: { backgroundColor: colors.successBg },
  circleBig: { fontSize: 64, fontWeight: '800', color: signal.onSignal, fontVariant: ['tabular-nums'] },
  circleSmall: { fontSize: 16, color: signal.onSignal, fontWeight: '700', marginTop: 2 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
});
