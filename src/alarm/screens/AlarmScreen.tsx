import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, Vibration, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { StackScreenProps } from '@react-navigation/stack';
import type { RootStackParamList } from '../../navigation/types';
import DemoBadge from '../DemoBadge';
import { ALARM_SPECS } from '../alarmTexts';
import { releaseLockScreen, setScreenBrightness, silencePhone } from '../notifier';
import { markSelfSafe, useAlarmState } from '../store';

type Props = StackScreenProps<RootStackParamList, 'Alarm Demo'>;

/** Ljusstyrkan när man ska söka skydd: skärmen ska inte lysa upp rummet. */
export const DIM_BRIGHTNESS = 0.1;

export default function AlarmScreen({ navigation, route }: Props) {
  const { id, type, message, building, place } = route.params;
  const spec = ALARM_SPECS[type];
  const insets = useSafeAreaInsets();
  const { selfSafe } = useAlarmState();
  const [silence, setSilence] = useState<'silent' | 'settings' | 'unsupported' | null>(null);
  const safe = selfSafe[id] !== undefined;

  // Låg ljusstyrka och en kort vibration – inget blinkande, inget ljud.
  useEffect(() => {
    if (spec.dim) setScreenBrightness(DIM_BRIGHTNESS);
    if (spec.vibrate) Vibration.vibrate(150);
    return () => {
      if (spec.dim) setScreenBrightness(-1);
      // Resten av appen ska aldrig synas ovanpå låsskärmen.
      releaseLockScreen();
    };
  }, [spec]);

  const dark = spec.dim;
  const buttonStyle = dark ? styles.buttonDark : { backgroundColor: spec.accent };
  const buttonText = dark ? styles.buttonTextDark : { color: spec.background };

  return (
    <View style={[styles.screen, { backgroundColor: spec.background, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
      <StatusBar barStyle={type === 'allClear' ? 'dark-content' : 'light-content'} />
      <DemoBadge dark={dark} top={insets.top + 8} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.headline, { color: spec.accent }]} accessibilityRole="header">
          {spec.headline}
        </Text>
        {building || place ? (
          <Text style={[styles.where, { color: spec.text }]}>{[building, place].filter(Boolean).join(' · ')}</Text>
        ) : null}
        <Text style={[styles.title, { color: spec.text }]}>{spec.title}</Text>
        {spec.lines.map((line) => (
          <Text key={line} style={[styles.line, { color: spec.text }]}>
            {line}
          </Text>
        ))}
        {message ? <Text style={[styles.message, { color: spec.text, borderColor: spec.accent }]}>{message}</Text> : null}

        <View style={styles.buttons}>
          {spec.silenceButton && (
            <Pressable
              onPress={async () => setSilence(await silencePhone())}
              style={({ pressed }) => [styles.button, buttonStyle, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Sätt telefonen på ljudlöst"
            >
              <Text style={[styles.buttonText, buttonText]}>
                {silence === 'silent' ? '✓ Telefonen är på ljudlöst' : 'Sätt telefonen på ljudlöst'}
              </Text>
            </Pressable>
          )}
          {silence === 'settings' && (
            <Text style={[styles.hint, { color: spec.text }]}>Ge appen tillgång till Stör ej och tryck sedan på knappen igen.</Text>
          )}
          {silence === 'unsupported' && (
            <Text style={[styles.hint, { color: spec.text }]}>Sätt telefonen på ljudlöst med knappen på sidan.</Text>
          )}

          {spec.safeButton && (
            <Pressable
              onPress={() => markSelfSafe(id)}
              disabled={safe}
              style={({ pressed }) => [styles.button, buttonStyle, safe && styles.done, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={spec.safeButton}
              accessibilityState={{ disabled: safe }}
            >
              <Text style={[styles.buttonText, buttonText]}>{safe ? '✓ Du har rapporterat: I säkerhet' : spec.safeButton}</Text>
            </Pressable>
          )}
        </View>

        <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Stäng larmskärmen" style={styles.close}>
          <Text style={[styles.closeText, { color: spec.text }]}>Stäng larmskärmen (demo)</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 24 },
  scroll: { paddingTop: 40, paddingBottom: 24 },
  pressed: { opacity: 0.7 },
  headline: { fontSize: 30, fontWeight: '900', letterSpacing: 1.5, marginBottom: 20 },
  where: { fontSize: 19, fontWeight: '800', marginTop: -8, marginBottom: 16, opacity: 0.9 },
  title: { fontSize: 30, fontWeight: '800', lineHeight: 38, marginBottom: 16 },
  line: { fontSize: 24, fontWeight: '600', lineHeight: 32, marginBottom: 12 },
  message: { fontSize: 20, fontWeight: '700', lineHeight: 28, marginTop: 8, paddingLeft: 12, borderLeftWidth: 4 },
  buttons: { marginTop: 32, gap: 14 },
  button: { borderRadius: 16, paddingVertical: 20, paddingHorizontal: 16, alignItems: 'center' },
  buttonDark: { backgroundColor: '#1C1C1C', borderWidth: 1, borderColor: '#3A3A3A' },
  buttonText: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  buttonTextDark: { color: '#BDBDBD' },
  done: { opacity: 0.75 },
  hint: { fontSize: 15, lineHeight: 21, opacity: 0.85 },
  close: { alignSelf: 'center', marginTop: 32, padding: 12 },
  closeText: { fontSize: 14, textDecorationLine: 'underline', opacity: 0.7 },
});
