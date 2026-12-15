import React, { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { callHelpline } from '../components/HelplineList';
import { LockedLinkHint } from '../components/RequireTier';
import { smsUrl } from '../components/CrisisContent';
import {
  APP_112_URL,
  MAYDAY_SCRIPT,
  PERSON_IN_WATER,
  SEA_QUESTIONS,
  SEA_SMS,
  SEA_SOURCE_URL,
  VHF_NOTE,
  VHF_STEPS,
} from '../data/seaRescue';
import { formatAccuracy, formatPositionNote, formatDDM, formatDecimal, mapLink, usePosition, type Position } from '../utils/location';
import type { StackScreenProps } from '@react-navigation/stack';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Sea Rescue'>;

export default function SeaRescueScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { state, refresh } = usePosition(true);
  const position: Position | undefined =
    state.status === 'ok' ? state.position : state.status === 'idle' ? undefined : state.last;
  const ddm = position ? formatDDM(position.latitude, position.longitude) : undefined;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Pressable
        onPress={() => callHelpline({ title: '112 – sjöräddning', text: '', tel: '112' })}
        style={({ pressed }) => [styles.urgent, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring 112 och begär sjöräddning"
      >
        <Text style={styles.urgentText}>Ring 112 – begär sjöräddning</Text>
        <Text style={styles.urgentSub}>Säg ”sjöräddning”. Telefonen skickar din position automatiskt med samtalet.</Text>
      </Pressable>

      <View style={[styles.card, styles.positionCard]}>
        <Text style={styles.cardTitle}>Din position</Text>
        {ddm && position ? (
          <>
            <Text style={styles.ddm} selectable accessibilityLabel={`Position ${ddm}`}>
              {ddm}
            </Text>
            <Text style={styles.decimal} selectable>
              {`${formatDecimal(position.latitude, position.longitude)} · ${formatPositionNote(position)}`}
            </Text>
            <Text style={styles.meta}>
              {`Uppdaterad ${new Date(position.timestamp).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}. Läs upp den för larmoperatören eller på VHF.`}
            </Text>
          </>
        ) : (
          state.status !== 'error' && (
            <View style={styles.row}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.meta}>Hittar din position …</Text>
            </View>
          )
        )}
        {state.status === 'locating' && position && <Text style={styles.meta}>Uppdaterar …</Text>}
        {state.status === 'error' && <Text style={styles.error}>{state.message}</Text>}

        <View style={styles.buttons}>
          <Pressable
            onPress={refresh}
            disabled={state.status === 'locating'}
            style={({ pressed }) => [styles.button, styles.buttonSoft, styles.flex, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Uppdatera position"
          >
            <Text style={styles.buttonSoftText}>Uppdatera</Text>
          </Pressable>
          <Pressable
            onPress={() =>
              position &&
              ddm &&
              Linking.openURL(smsUrl('', SEA_SMS(`${ddm} (${formatAccuracy(position.accuracy)})`, mapLink(position.latitude, position.longitude))))
            }
            disabled={!position}
            style={({ pressed }) => [styles.button, styles.flex, (!position || pressed) && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Dela position via sms"
          >
            <Text style={styles.buttonText}>Dela via sms</Text>
          </Pressable>
        </View>
        <Text style={styles.note}>Positionen visas bara här och sparas inte. Den skickas bara om du själv delar den.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Var beredd att svara på</Text>
        {SEA_QUESTIONS.map((q) => (
          <Text key={q} style={styles.bullet}>{`•  ${q}`}</Text>
        ))}
      </View>

      <Section title="Larma på VHF kanal 16" emoji="📻">
        {VHF_STEPS.map((s, k) => (
          <Step key={s} n={k + 1} text={s} />
        ))}
        <View style={styles.script}>
          {MAYDAY_SCRIPT.map((line) => (
            <Text key={line} style={[styles.scriptLine, line.startsWith('MAYDAY') && styles.scriptStrong]}>
              {line.replace('{POS}', ddm ?? '[er position]')}
            </Text>
          ))}
        </View>
        <Text style={styles.note}>{VHF_NOTE}</Text>
      </Section>

      <Section title="Någon har fallit i vattnet" emoji="🛟">
        {PERSON_IN_WATER.map((s, k) => (
          <Step key={s} n={k + 1} text={s} />
        ))}
      </Section>

      <Pressable
        onPress={() => Linking.openURL(APP_112_URL)}
        style={({ pressed }) => [styles.card, styles.head, pressed && styles.pressed]}
        accessibilityRole="link"
        accessibilityLabel="Läs om 112-appen"
      >
        <Text style={styles.emoji}>📱</Text>
        <View style={styles.flex}>
          <Text style={styles.cardTitle}>Ladda ner 112-appen</Text>
          <Text style={styles.cardText}>
            SOS Alarms app visar dina koordinater och skickar positionen när du larmar. Den kan också varna dig om någon
            har hamnat i vattnet nära dig.
          </Text>
        </View>
        <Text style={styles.chevron}>↗</Text>
      </Pressable>

      <Pressable
        onPress={() => navigation.navigate('Volunteering', { category: 'water' })}
        style={({ pressed }) => [styles.volunteer, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.volunteerText}>Bli frivillig räddare ›</Text>
        <Text style={styles.volunteerSub}>Sjöräddare, livräddare och sjövärn</Text>
        <LockedLinkHint route="Volunteering" />
      </Pressable>
      <Pressable onPress={() => Linking.openURL(SEA_SOURCE_URL)} accessibilityRole="link" style={styles.source}>
        <Text style={styles.footer}>Källa: Sjöfartsverket – När olyckan är framme ↗</Text>
      </Pressable>
    </ScrollView>
  );
}

function Section({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) {
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.card}>
      <Pressable onPress={() => setOpen(!open)} style={styles.head} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={[styles.cardTitle, styles.flex]}>{title}</Text>
        <Text style={styles.chevron}>{open ? '−' : '+'}</Text>
      </Pressable>
      {open && children}
    </View>
  );
}

function Step({ n, text }: { n: number; text: string }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.step}>
      <View style={styles.stepNo}>
        <Text style={styles.stepNoText}>{String(n)}</Text>
      </View>
      <Text style={styles.stepText}>{text}</Text>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  pressed: { opacity: 0.7 },
  urgent: { backgroundColor: colors.danger, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', marginBottom: spacing.md },
  urgentText: { color: colors.onDanger, fontSize: 19, fontWeight: '800' },
  urgentSub: { color: colors.onDanger, fontSize: 13, marginTop: 4, textAlign: 'center' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.success },
  positionCard: { borderColor: colors.info, borderWidth: 2 },
  head: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 24, width: 40 },
  cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 20 },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  ddm: { fontSize: 24, fontWeight: '800', color: colors.info, marginTop: spacing.md, fontVariant: ['tabular-nums'] },
  decimal: { fontSize: 15, color: colors.text, marginTop: 4, fontVariant: ['tabular-nums'] },
  meta: { fontSize: 13, color: colors.muted, marginTop: spacing.sm, marginLeft: 0, lineHeight: 19, flexShrink: 1 },
  error: { fontSize: 14, color: colors.dangerText, marginTop: spacing.md, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  buttons: { flexDirection: 'row', gap: spacing.sm },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.md },
  buttonText: { color: colors.onPrimary, fontSize: 15, fontWeight: '700' },
  buttonSoft: { backgroundColor: colors.primarySoft },
  buttonSoftText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  note: { fontSize: 13, color: colors.muted, marginTop: spacing.md, lineHeight: 19, fontStyle: 'italic' },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: spacing.sm },
  step: { flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.md },
  stepNo: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.dangerSoft, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md, marginTop: 1 },
  stepNoText: { color: colors.dangerText, fontWeight: '800', fontSize: 13 },
  stepText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22 },
  script: { backgroundColor: colors.infoSoft, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md },
  scriptLine: { fontSize: 15, color: colors.text, lineHeight: 24 },
  scriptStrong: { fontWeight: '800' },
  source: { alignSelf: 'center', padding: spacing.sm },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center' },
  volunteer: { paddingVertical: spacing.sm, marginBottom: spacing.md },
  volunteerText: { color: colors.accentText, fontWeight: '700', fontSize: 15 },
  volunteerSub: { color: colors.muted, fontSize: 13, marginTop: 2 },

});
