import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LockedLinkHint } from '../components/RequireTier';
import type { StackScreenProps } from '@react-navigation/stack';
import { MOBILE_INFO, SIGNALS, TEST_INFO, type Signal } from '../data/vma';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';
import { formatTestAlarm, nextTestAlarm } from '../utils/testAlarm';
import { WarningSignal } from '../utils/warningSignal';

type Props = StackScreenProps<RootStackParamList, 'Warning Signals'>;

const SOURCE_URL = 'https://www.krisinformation.se/varningssystem/vma-flyglarm-och-beredskapslarm/sa-later-de-olika-varningssignalerna/';

const duration = (ms: number) => {
  const s = Math.round(ms / 1000);
  return s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}` : `${s} s`;
};

/**
 * VMA och Hesa Fredrik (REDO_PLAN.md modul 35) – alltid gratis. Signalerna spelas som syntes enligt
 * tidsmönstret i src/data/vma.ts, och under uppspelningen syns hela tiden "Detta är bara en uppspelning".
 */
export default function WarningSignalsScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const player = useRef(new WarningSignal()).current;
  const [playing, setPlaying] = useState<Signal['id'] | null>(null);
  const next = nextTestAlarm();

  const stop = useCallback(() => {
    player.stop();
    setPlaying(null);
  }, [player]);

  // Tystnar när man lämnar skärmen.
  useFocusEffect(useCallback(() => stop, [stop]));
  useEffect(() => stop, [stop]);

  const play = (s: Signal) => {
    if (playing === s.id) return stop();
    setPlaying(s.id);
    player.start(s, () => setPlaying((p) => (p === s.id ? null : p)));
  };

  const current = SIGNALS.find((s) => s.id === playing);

  return (
    <View style={styles.root}>
      {current && (
        <View style={styles.banner} accessibilityLiveRegion="polite" accessibilityRole="alert">
          <View style={styles.flex}>
            <Text style={styles.bannerTitle}>Detta är bara en uppspelning</Text>
            <Text style={styles.bannerText}>{`${current.name} · ${duration(current.synth.totalMs)}`}</Text>
          </View>
          <Pressable onPress={stop} style={({ pressed }) => [styles.bannerStop, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Stoppa uppspelningen">
            <Text style={styles.bannerStopText}>Stoppa</Text>
          </Pressable>
        </View>
      )}
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.label}>Nästa provlarm</Text>
          <Text style={styles.next}>{formatTestAlarm(next)}</Text>
          <Text style={styles.cardText}>{TEST_INFO}</Text>
          <Text style={[styles.cardText, styles.spaced]}>{`📱 ${MOBILE_INFO}`}</Text>
        </View>

        {SIGNALS.map((s) => {
          const on = playing === s.id;
          return (
            <View key={s.id} style={styles.card}>
              <Text style={styles.cardTitle}>{s.name}</Text>
              <Text style={styles.pattern}>{s.pattern}</Text>
              <Pressable
                onPress={() => play(s)}
                style={({ pressed }) => [styles.play, on && styles.playOn, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={on ? `Stoppa ${s.name}` : `Lyssna på ${s.name}, uppspelning`}
              >
                <Text style={[styles.playText, on && styles.playTextOn]}>{on ? '■  Stoppa' : `▶  Lyssna (${duration(s.synth.totalMs)})`}</Text>
              </Pressable>
              <Text style={styles.label}>När</Text>
              <Text style={styles.cardText}>{s.when}</Text>
              <Text style={styles.label}>Gör så här</Text>
              {s.doNow.map((t, i) => (
                <Text key={t} style={styles.bullet}>{`${i + 1}.  ${t}`}</Text>
              ))}
              {(s.id === 'vma' || s.id === 'flyglarm') && (
                <Pressable onPress={() => navigation.navigate('Shelter')} style={({ pressed }) => [styles.link, pressed && styles.pressed]} accessibilityRole="button">
                  <Text style={styles.linkText}>{s.id === 'vma' ? 'Stanna inne – så gör du ›' : 'Hitta skyddsrum ›'}</Text>
                </Pressable>
              )}
              {s.id === 'beredskapslarm' && (
                <>
                  <Pressable onPress={() => navigation.navigate('Total Defence')} style={({ pressed }) => [styles.link, pressed && styles.pressed]} accessibilityRole="button">
                    <Text style={styles.linkText}>Är jag krigsplacerad? ›</Text>
                    <LockedLinkHint route="Total Defence" />
                  </Pressable>
                  <Pressable onPress={() => navigation.navigate('Home Preparedness', { tab: 'war' })} style={({ pressed }) => [styles.link, pressed && styles.pressed]} accessibilityRole="button">
                    <Text style={styles.linkText}>Om kriget kommer – hemberedskap ›</Text>
                  </Pressable>
                </>
              )}
            </View>
          );
        })}

        <Pressable onPress={() => Linking.openURL(SOURCE_URL)} accessibilityRole="link" style={styles.source}>
          <Text style={styles.footer}>
            Uppspelningen följer signalernas tidsmönster men är inte myndigheternas egen ljudfil. Läs mer på Krisinformation.se ↗
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    banner: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accent, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
    bannerTitle: { fontFamily: fonts.label, fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.8, color: colors.onAccent },
    bannerText: { fontSize: 14, color: colors.onAccent, marginTop: 2 },
    bannerStop: { borderWidth: 2, borderColor: colors.onAccent, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 8, marginLeft: spacing.md },
    bannerStopText: { color: colors.onAccent, fontWeight: '800' },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
    cardTitle: { fontSize: 21, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    cardText: { fontSize: 15, color: colors.muted, marginTop: 4, lineHeight: 22 },
    spaced: { marginTop: spacing.sm },
    next: { fontFamily: fonts.display, fontSize: 26, color: colors.text, marginTop: 4 },
    pattern: { fontSize: 15, color: colors.text, marginTop: 6, lineHeight: 22 },
    label: { fontFamily: fonts.label, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, color: colors.muted, marginTop: spacing.md },
    bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
    play: { marginTop: spacing.md, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.primary, borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 14 },
    playOn: { backgroundColor: colors.primary },
    playText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
    playTextOn: { color: colors.onPrimary },
    link: { marginTop: spacing.md, paddingVertical: 4 },
    linkText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
    source: { marginTop: spacing.md },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 18 },
  });
