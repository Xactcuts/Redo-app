import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Pressable, ScrollView, StyleSheet, Text, Vibration, View } from 'react-native';
import { useKeepAwake } from '@sayem314/react-native-keep-awake';
import { smsUrl } from '../components/CrisisContent';
import {
  ALARM_SPEECH,
  CALL_DELAY_MS,
  HOW_IT_WORKS,
  SAY_TO_112,
  SIREN_DUCK_LEVEL,
  SMS_TEXT,
  SPEECH_DUCK_MS,
  SPEECH_EVERY_MS,
  STOP_HOLD_MS,
  WALK_TIPS,
} from '../data/walkSafe';
import { formatAccuracy, formatPositionNote, formatDDM, formatDecimal, mapLink, usePosition, type Position } from '../utils/location';
import { Siren } from '../utils/siren';
import { useSpeaker } from '../utils/speech';
import { type Colors, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

const POSITION_REFRESH_MS = 30000;

export default function WalkSafeScreen() {
  const styles = useStyles(makeStyles);
  useKeepAwake(); // skärmen ska vara tänd och larmknappen nära till hands
  const { state, refresh } = usePosition(true);
  const [alarm, setAlarm] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const siren = useRef(new Siren()).current;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const active = useRef(false);
  const { say, stop: stopSpeech } = useSpeaker(true);

  const position: Position | undefined =
    state.status === 'ok' ? state.position : state.status === 'idle' ? undefined : state.last;

  // Håll positionen färsk medan skärmen är öppen.
  useEffect(() => {
    const t = setInterval(() => refresh(), POSITION_REFRESH_MS);
    return () => clearInterval(t);
  }, [refresh]);

  const announce = useCallback(() => {
    siren.setLevel(SIREN_DUCK_LEVEL);
    say(ALARM_SPEECH, true);
    timers.current.push(setTimeout(() => active.current && siren.setLevel(1), SPEECH_DUCK_MS));
  }, [say, siren]);

  const startAlarm = async () => {
    if (active.current) return;
    active.current = true;
    setAlarm(true);
    Vibration.vibrate([0, 600, 300, 600], true);
    await siren.start();
    announce();
    const loop = setInterval(() => active.current && AppState.currentState !== 'background' && announce(), SPEECH_EVERY_MS);
    timers.current.push(loop as unknown as ReturnType<typeof setTimeout>);
    timers.current.push(setTimeout(() => active.current && Linking.openURL('tel:112').catch(() => {}), CALL_DELAY_MS));
    refresh();
  };

  const stopAlarm = useCallback(async () => {
    active.current = false;
    setAlarm(false);
    timers.current.forEach((t) => {
      clearTimeout(t);
      clearInterval(t as unknown as ReturnType<typeof setInterval>);
    });
    timers.current = [];
    Vibration.cancel();
    stopSpeech();
    await siren.stop();
  }, [siren, stopSpeech]);

  // Tyst under 112-samtalet, tjut igen när användaren är tillbaka i appen.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (!active.current) return;
      if (next === 'active') {
        siren.setLevel(1);
        announce();
      } else {
        siren.setLevel(0);
        stopSpeech();
      }
    });
    return () => sub.remove();
  }, [announce, siren, stopSpeech]);

  // Stäng av allt om skärmen lämnas.
  useEffect(
    () => () => {
      if (active.current) stopAlarm();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const ddm = position ? formatDDM(position.latitude, position.longitude) : undefined;
  const positionBlock = (big: boolean) => (
    <View>
      {ddm && position ? (
        <>
          <Text style={[styles.ddm, big && styles.ddmBig]} selectable>
            {ddm}
          </Text>
          <Text style={[styles.decimal, big && styles.decimalBig]} selectable>
            {`${formatDecimal(position.latitude, position.longitude)} · ${formatPositionNote(position)}`}
          </Text>
        </>
      ) : (
        <Text style={[styles.decimal, big && styles.decimalBig]}>
          {state.status === 'error' ? state.message : 'Hämtar din position …'}
        </Text>
      )}
    </View>
  );

  // ---- Larm pågår --------------------------------------------------------------------------
  if (alarm) {
    return (
      <ScrollView style={styles.alarmScreen} contentContainerStyle={styles.scroll}>
        <Text style={styles.alarmTitle}>🚨 LARM PÅGÅR</Text>
        <Text style={styles.alarmText}>Telefonappen öppnas med 112 – tryck på den gröna luren.</Text>

        <View style={styles.alarmCard}>
          <Text style={styles.alarmLabel}>DIN POSITION</Text>
          {positionBlock(true)}
        </View>

        <View style={styles.alarmCard}>
          <Text style={styles.alarmLabel}>SÄG TILL 112</Text>
          {SAY_TO_112.map((t) => (
            <Text key={t} style={styles.alarmBullet}>{`•  ${t}`}</Text>
          ))}
        </View>

        <Pressable
          onPress={() => Linking.openURL('tel:112').catch(() => {})}
          style={({ pressed }) => [styles.alarmButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ring 112 igen"
        >
          <Text style={styles.alarmButtonText}>📞 Ring 112</Text>
        </Pressable>
        <Pressable
          onPress={() =>
            position &&
            ddm &&
            Linking.openURL(smsUrl('', SMS_TEXT(`${ddm} (${formatAccuracy(position.accuracy)})`, mapLink(position.latitude, position.longitude))))
          }
          disabled={!position}
          style={({ pressed }) => [styles.alarmButton, styles.alarmButtonSoft, (!position || pressed) && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Skicka min position via sms"
        >
          <Text style={styles.alarmButtonSoftText}>💬 Skicka min position via sms</Text>
        </Pressable>

        <Pressable
          onLongPress={stopAlarm}
          delayLongPress={STOP_HOLD_MS}
          style={({ pressed }) => [styles.stopButton, pressed && styles.stopPressed]}
          accessibilityRole="button"
          accessibilityLabel="Stäng av larmet"
          accessibilityHint="Håll inne i två sekunder"
          accessibilityActions={[{ name: 'activate', label: 'Stäng av larmet' }]}
          onAccessibilityAction={stopAlarm}
        >
          <Text style={styles.stopText}>Håll inne 2 sekunder för att stänga av</Text>
        </Pressable>
      </ScrollView>
    );
  }

  // ---- Redo -----------------------------------------------------------------------------------
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Text style={styles.lead}>
        Känner du dig rädd när du går ensam? Ha appen öppen i handen. Om något händer – tryck på larmknappen.
      </Text>

      <View style={styles.alarmArea}>
        <Pressable
          onPress={startAlarm}
          style={({ pressed }) => [styles.alarmCircle, pressed && styles.alarmCirclePressed]}
          accessibilityRole="button"
          accessibilityLabel="Larm – startar siren och ringer 112"
        >
          <Text style={styles.alarmCircleBig}>LARM</Text>
          <Text style={styles.alarmCircleSmall}>Siren + 112</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>📍 Din position</Text>
        {positionBlock(false)}
        <Text style={styles.small}>Uppdateras var 30:e sekund. Positionen sparas inte och skickas bara om du själv ringer eller skickar sms.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Så fungerar larmet</Text>
        {HOW_IT_WORKS.map((t, i) => (
          <View key={t} style={styles.step}>
            <View style={styles.stepNo}>
              <Text style={styles.stepNoText}>{String(i + 1)}</Text>
            </View>
            <Text style={styles.stepText}>{t}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Pressable onPress={() => setTipsOpen(!tipsOpen)} style={styles.row} accessibilityRole="button" accessibilityState={{ expanded: tipsOpen }}>
          <Text style={[styles.cardTitle, styles.flex]}>🌙 Tips när du går ensam</Text>
          <Text style={styles.chevron}>{tipsOpen ? '−' : '+'}</Text>
        </Pressable>
        {tipsOpen &&
          WALK_TIPS.map((t) => (
            <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
          ))}
      </View>

      <Text style={styles.footer}>Skärmen hålls tänd medan den här sidan är öppen. Larma bara om du behöver hjälp.</Text>
    </ScrollView>
  );
}

const CIRCLE = 230;
const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: '#1D1B2C' },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  lead: { fontSize: 16, color: '#E7E4F5', lineHeight: 23, textAlign: 'center' },
  alarmArea: { alignItems: 'center', justifyContent: 'center', marginVertical: spacing.xl },
  alarmCircle: {
    width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, backgroundColor: colors.danger,
    alignItems: 'center', justifyContent: 'center', borderWidth: 10, borderColor: '#F28B7F',
  },
  alarmCirclePressed: { backgroundColor: '#9E2A1F' },
  alarmCircleBig: { color: '#fff', fontSize: 52, fontWeight: '900', letterSpacing: 4 },
  alarmCircleSmall: { color: '#fff', fontSize: 16, fontWeight: '700', marginTop: 4 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  ddm: { fontSize: 20, fontWeight: '800', color: '#1F5FA8', fontVariant: ['tabular-nums'] },
  ddmBig: { fontSize: 26, color: '#fff' },
  decimal: { fontSize: 14, color: colors.text, marginTop: 4, fontVariant: ['tabular-nums'] },
  decimalBig: { fontSize: 17, color: '#FFE3DF' },
  small: { fontSize: 12, color: colors.muted, marginTop: spacing.sm, lineHeight: 17 },
  step: { flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.sm },
  stepNo: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.dangerSoft, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md, marginTop: 1 },
  stepNoText: { color: colors.dangerText, fontWeight: '800', fontSize: 12 },
  stepText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 21 },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
  footer: { fontSize: 12, color: '#A9A5C2', textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  // Larm pågår
  alarmScreen: { flex: 1, backgroundColor: colors.danger },
  alarmTitle: { fontSize: 30, fontWeight: '900', color: '#fff', textAlign: 'center', letterSpacing: 1 },
  alarmText: { fontSize: 17, color: '#fff', textAlign: 'center', marginTop: spacing.sm, lineHeight: 24 },
  alarmCard: { backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.md },
  alarmLabel: { fontSize: 12, fontWeight: '800', color: '#FFD3CC', letterSpacing: 1, marginBottom: spacing.sm },
  alarmBullet: { fontSize: 16, color: '#fff', lineHeight: 23, marginTop: 4 },
  alarmButton: { backgroundColor: '#fff', borderRadius: radius.md, paddingVertical: 16, alignItems: 'center', marginTop: spacing.md },
  alarmButtonText: { color: colors.dangerText, fontSize: 19, fontWeight: '900' },
  alarmButtonSoft: { backgroundColor: 'rgba(255,255,255,0.2)' },
  alarmButtonSoftText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  stopButton: { borderWidth: 2, borderColor: '#fff', borderRadius: radius.md, paddingVertical: 18, alignItems: 'center', marginTop: spacing.xl },
  stopPressed: { backgroundColor: 'rgba(0,0,0,0.3)' },
  stopText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
