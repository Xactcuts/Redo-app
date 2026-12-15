import React, { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { callHelpline } from '../components/HelplineList';
import { smsUrl } from '../components/CrisisContent';
import PrepChecklist from '../components/PrepChecklist';
import {
  ADVICE,
  ALARM_QUESTIONS,
  ALARM_STEPS,
  CATEGORIES,
  HELP_PHONE_NOTE,
  MOUNTAIN_LINKS,
  MOUNTAIN_SMS,
  NOT_URGENT,
  PLAN_STEPS,
  STORAGE_PREFIX,
  WHILE_WAITING,
} from '../data/mountainSafety';
import type { RootStackParamList } from '../navigation/types';
import { formatAccuracy, formatPositionNote, formatDecimal, formatSweref, mapLink, usePosition, type Position } from '../utils/location';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';
import { FEATURE_TIER } from '../access/tiers';
import RequireTier, { LockedLinkHint } from '../components/RequireTier';

type Props = StackScreenProps<RootStackParamList, 'Mountain Safety'>;
type Tab = 'alarm' | 'prep' | 'advice';

const TABS: [Tab, string][] = [
  ['alarm', 'Larma'],
  ['prep', 'Före turen'],
  ['advice', 'Råd i fjällen'],
];

export default function MountainSafetyScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'alarm');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Pressable
        onPress={() => callHelpline({ title: '112 – fjällräddning', text: '', tel: '112' })}
        style={({ pressed }) => [styles.urgent, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring 112 och begär fjällräddning"
      >
        <Text style={styles.urgentText}>Ring 112 – begär fjällräddning</Text>
        <Text style={styles.urgentSub}>Säg ”fjällräddning”. Telefonen skickar din position automatiskt med samtalet.</Text>
      </Pressable>

      <Pressable
        onPress={() => navigation.navigate('Trail Map')}
        style={({ pressed }) => [styles.card, styles.row, styles.mapCard, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Öppna fjällkartan"
      >
        <Text style={styles.emoji}>🗺️</Text>
        <View style={styles.flex}>
          <Text style={styles.cardTitle}>Fjällkarta med din position</Text>
          <Text style={styles.mapText}>Se var du är och åt vilket håll du går. Spara kartan hemma så fungerar den utan täckning. Prototyp.</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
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

      {tab === 'alarm' && <AlarmTab />}

      {tab === 'prep' && (
        <RequireTier tier={FEATURE_TIER.mountainPrep} feature="planering och packlista för fjällturen">
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🗺️ Planera turen</Text>
            {PLAN_STEPS.map((t) => (
              <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
            ))}
          </View>
          <PrepChecklist
            edge="success"
            categories={CATEGORIES}
            storagePrefix={STORAGE_PREFIX}
            title="Packlista för fjällturen"
            intro="Grunden är att hålla sig varm, torr och mätt – utan att bära för tungt. Bocka av när du packar. Listan sparas bara i telefonen."
          />
        </RequireTier>
      )}

      {tab === 'advice' && (
        <RequireTier tier={FEATURE_TIER.mountainAdvice} feature="råd i fjällen">
          {ADVICE.map((a) => (
            <Section key={a.id} title={a.title} emoji={a.emoji}>
              {a.points.map((t) => (
                <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
              ))}
            </Section>
          ))}
        </RequireTier>
      )}

      <Text style={styles.section}>Läs mer</Text>
      {MOUNTAIN_LINKS.map((l) => (
        <Pressable
          key={l.url}
          onPress={() => Linking.openURL(l.url)}
          style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel={`Öppna ${l.title}`}
        >
          <View style={styles.flex}>
            <Text style={styles.linkTitle}>{l.title}</Text>
            <Text style={styles.meta}>{l.source}</Text>
          </View>
          <Text style={styles.chevron}>↗</Text>
        </Pressable>
      ))}
      <Pressable
        onPress={() => navigation.navigate('Lost')}
        style={({ pressed }) => [styles.volunteer, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.volunteerText}>Om du går vilse ›</Text>
        <Text style={styles.volunteerSub}>Stanna, larma och syns – och ett barnläge</Text>
      </Pressable>
      <Pressable
        onPress={() => navigation.navigate('Right Of Access')}
        style={({ pressed }) => [styles.volunteer, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.volunteerText}>Allemansrätten och eldning ›</Text>
        <Text style={styles.volunteerSub}>Tälta, elda och ha hund med dig i naturen</Text>
        <LockedLinkHint route="Right Of Access" />
      </Pressable>
      <Pressable
        onPress={() => navigation.navigate('Volunteering', { category: 'search' })}
        style={({ pressed }) => [styles.volunteer, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.volunteerText}>Bli frivillig räddare ›</Text>
        <Text style={styles.volunteerSub}>Fjällräddningen, räddningshundar och sökinsatser</Text>
        <LockedLinkHint route="Volunteering" />
      </Pressable>
      <Text style={styles.footer}>
        Råden kommer från Polisen, Fjällsäkerhetsrådet (Naturvårdsverket) och Svenska Turistföreningen. Kontrollerade november 2026.
      </Text>
    </ScrollView>
  );
}

function AlarmTab() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { state, refresh } = usePosition(true);
  const position: Position | undefined =
    state.status === 'ok' ? state.position : state.status === 'idle' ? undefined : state.last;
  const sweref = position ? formatSweref(position.latitude, position.longitude) : undefined;
  const decimal = position ? formatDecimal(position.latitude, position.longitude) : undefined;

  return (
    <>
      <View style={[styles.card, styles.positionCard]}>
        <Text style={styles.cardTitle}>Din position</Text>
        {position && sweref && decimal ? (
          <>
            <Text style={styles.label}>Fjällkartan (SWEREF 99 TM)</Text>
            <Text style={styles.coord} selectable accessibilityLabel={`Position på fjällkartan ${sweref}`}>
              {sweref}
            </Text>
            <Text style={styles.label}>Grader (WGS 84)</Text>
            <Text style={styles.decimal} selectable>
              {`${decimal} · ${formatPositionNote(position)}`}
            </Text>
            <Text style={styles.metaText}>
              {`Uppdaterad ${new Date(position.timestamp).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}. Läs upp den för larmoperatören. Positionen fungerar utan mobiltäckning.`}
            </Text>
          </>
        ) : (
          state.status !== 'error' && (
            <View style={styles.rowGap}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.metaText}>Hittar din position …</Text>
            </View>
          )
        )}
        {state.status === 'locating' && position && <Text style={styles.metaText}>Uppdaterar …</Text>}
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
              sweref &&
              decimal &&
              Linking.openURL(
                smsUrl('', MOUNTAIN_SMS(`${decimal} (${formatAccuracy(position.accuracy)})`, sweref, mapLink(position.latitude, position.longitude))),
              )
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
        <Text style={styles.cardTitle}>Så larmar du</Text>
        {ALARM_STEPS.map((s, k) => (
          <Step key={s} n={k + 1} text={s} />
        ))}
        <Text style={styles.note}>{HELP_PHONE_NOTE}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Var beredd att berätta</Text>
        {ALARM_QUESTIONS.map((q) => (
          <Text key={q} style={styles.bullet}>{`•  ${q}`}</Text>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>⏳ Medan ni väntar på hjälp</Text>
        {WHILE_WAITING.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
      </View>

      <Pressable
        onPress={() => callHelpline({ title: 'Polisen 114 14', text: '', tel: '11414' })}
        style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring polisen 114 14"
      >
        <Text style={styles.emoji}>📞</Text>
        <Text style={[styles.cardText, styles.flex]}>{NOT_URGENT}</Text>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
    </>
  );
}

function Section({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) {
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.card}>
      <Pressable onPress={() => setOpen(!open)} style={styles.row} accessibilityRole="button" accessibilityState={{ expanded: open }}>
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
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  urgent: { backgroundColor: colors.danger, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', marginBottom: spacing.md },
  urgentText: { color: colors.onDanger, fontSize: 19, fontWeight: '800' },
  urgentSub: { color: colors.onDanger, fontSize: 13, marginTop: 4, textAlign: 'center' },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, textAlign: 'center', fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
  tabTextOn: { color: colors.text },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.success },
  mapCard: { borderColor: colors.success, backgroundColor: colors.successSoft },
  mapText: { fontSize: 13, color: colors.muted, marginTop: 4, lineHeight: 18 },
  positionCard: { borderColor: colors.success, borderWidth: 2 },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  emoji: { fontSize: 24, width: 40 },
  cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardText: { fontSize: 14, color: colors.text, lineHeight: 21 },
  label: { fontSize: 12, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: spacing.md, fontFamily: fonts.label },
  coord: { fontSize: 24, fontWeight: '800', color: colors.success, marginTop: 2, fontVariant: ['tabular-nums'] },
  decimal: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: 2, fontVariant: ['tabular-nums'] },
  metaText: { fontSize: 13, color: colors.muted, marginTop: spacing.sm, lineHeight: 19, flexShrink: 1 },
  error: { fontSize: 14, color: colors.dangerText, marginTop: spacing.md, lineHeight: 20 },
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
  section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.lg, marginBottom: spacing.sm, fontFamily: fonts.label },
  linkTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  volunteer: { paddingVertical: spacing.sm, marginBottom: spacing.md },
  volunteerText: { color: colors.accentText, fontWeight: '700', fontSize: 15 },
  volunteerSub: { color: colors.muted, fontSize: 13, marginTop: 2 },

});
