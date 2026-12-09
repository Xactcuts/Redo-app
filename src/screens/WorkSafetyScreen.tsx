import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import PrepChecklist from '../components/PrepChecklist';
import {
  BRIEF_PREFIX,
  BRIEFING,
  DEBRIEF_PREFIX,
  DEBRIEF_QUESTIONS,
  DEBRIEFING,
  FIVE_STEPS,
  TOOLS,
  WORK_LINKS,
} from '../data/workSafety';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Work Safety'>;
type Tab = 'before' | 'after' | 'tools';

const TABS: [Tab, string][] = [
  ['before', 'Före'],
  ['after', 'Efter'],
  ['tools', 'Verktyg'],
];

export default function WorkSafetyScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'before');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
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

      {tab === 'before' && (
        <>
          <FiveSteps />
          <PrepChecklist
            edge="info"
            categories={BRIEFING}
            storagePrefix={BRIEF_PREFIX}
            title="Pre-job briefing"
            intro="En kort genomgång med alla som ska vara med, innan arbetet börjar. Gå igenom punkterna tillsammans och nollställ listan inför nästa jobb."
          />
        </>
      )}

      {tab === 'after' && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Post-job debriefing</Text>
            <Text style={styles.cardText}>
              Några minuter tillsammans direkt efter jobbet. Syftet är att lära – inte att hitta någon att skylla på. Börja med de fyra frågorna.
            </Text>
            {DEBRIEF_QUESTIONS.map((d, i) => (
              <View key={d.q} style={styles.question}>
                <Text style={styles.qNum}>{`${i + 1}`}</Text>
                <View style={styles.flex}>
                  <Text style={styles.qText}>{d.q}</Text>
                  <Text style={styles.qHint}>{d.hint}</Text>
                </View>
              </View>
            ))}
          </View>
          <PrepChecklist
            edge="info"
            categories={DEBRIEFING}
            storagePrefix={DEBRIEF_PREFIX}
            title="Innan ni går därifrån"
            intro="Avsluta arbetet ordentligt: lämna platsen säker, rapportera och ta hand om varandra."
          />
          <Pressable
            onPress={() => navigation.navigate('Crisis Management', { role: 'colleague' })}
            style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <View style={styles.flex}>
              <Text style={styles.linkTitle}>Har något allvarligt hänt?</Text>
              <Text style={styles.cardText}>Så stöttar du en kollega efter en traumatisk händelse.</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </>
      )}

      {tab === 'tools' && (
        <>
          <Text style={styles.intro}>Verktyg som gör det lättare att göra rätt – särskilt när det är bråttom, nytt eller viktigt.</Text>
          {TOOLS.map((t) => (
            <View key={t.title} style={styles.card}>
              <Text style={styles.cardTitle}>{`${t.emoji}  ${t.title}`}</Text>
              <Text style={styles.cardText}>{t.text}</Text>
              {t.steps?.map((s) => (
                <Text key={s} style={styles.bullet}>{`•  ${s}`}</Text>
              ))}
            </View>
          ))}
        </>
      )}

      <Text style={styles.section}>Läs mer</Text>
      {WORK_LINKS.map((l) => (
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
      <Text style={styles.footer}>Arbetsplatsens egna rutiner och instruktioner gäller alltid före råden här.</Text>
    </ScrollView>
  );
}

/** Fem steg innan – gå igenom ett steg i taget. Ett "nej" stoppar och visar vad du gör då. */
function FiveSteps() {
  const styles = useStyles(makeStyles);
  const [step, setStep] = useState(0);
  const [stopped, setStopped] = useState(false);
  const done = step >= FIVE_STEPS.length;
  const restart = () => {
    setStep(0);
    setStopped(false);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Fem steg innan</Text>
      <Text style={styles.cardText}>En snabb egenkontroll precis innan du börjar. Svara ärligt på varje fråga.</Text>
      <View style={styles.dots}>
        {FIVE_STEPS.map((s, i) => (
          <View key={s.title} style={[styles.dot, i < step && styles.dotDone, i === step && !done && styles.dotNow]} />
        ))}
      </View>

      {stopped ? (
        <View style={styles.stopBox}>
          <Text style={styles.stopTitle}>✋ Börja inte än</Text>
          <Text style={styles.stepText}>
            {`Steget "${FIVE_STEPS[step].title}" är inte klart. Stoppa, ta reda på det som saknas och fråga din arbetsledare eller en kollega. Det är alltid rätt att stoppa.`}
          </Text>
          <Pressable onPress={() => setStopped(false)} style={styles.secondary} accessibilityRole="button">
            <Text style={styles.secondaryText}>Nu är det löst – fortsätt</Text>
          </Pressable>
        </View>
      ) : done ? (
        <View style={styles.okBox}>
          <Text style={styles.okTitle}>✓ Alla fem steg klara</Text>
          <Text style={styles.stepText}>Du är redo att börja. Stanna upp igen om något ändras under arbetet.</Text>
          <Pressable onPress={restart} style={styles.secondary} accessibilityRole="button">
            <Text style={styles.secondaryText}>Börja om</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.stepBox}>
          <Text style={styles.stepLabel}>{`Steg ${step + 1} av ${FIVE_STEPS.length}: ${FIVE_STEPS[step].title}`}</Text>
          <Text style={styles.stepQuestion}>{FIVE_STEPS[step].question}</Text>
          {FIVE_STEPS[step].points.map((p) => (
            <Text key={p} style={styles.bullet}>{`•  ${p}`}</Text>
          ))}
          <View style={styles.answers}>
            <Pressable onPress={() => setStep(step + 1)} style={[styles.answer, styles.yes]} accessibilityRole="button">
              <Text style={styles.yesText}>Ja</Text>
            </Pressable>
            <Pressable onPress={() => setStopped(true)} style={[styles.answer, styles.no]} accessibilityRole="button">
              <Text style={styles.noText}>Nej / osäker</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, textAlign: 'center', fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
  tabTextOn: { color: colors.text },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.info },
  row: { flexDirection: 'row', alignItems: 'center' },
  cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 21 },
  intro: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
  dots: { flexDirection: 'row', marginTop: spacing.md },
  dot: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.primarySoft, marginRight: 4 },
  dotDone: { backgroundColor: colors.successBg },
  dotNow: { backgroundColor: colors.primary },
  stepBox: { marginTop: spacing.md },
  stepLabel: { fontSize: 12, color: colors.primary, textTransform: 'uppercase', letterSpacing: 1, fontFamily: fonts.label },
  stepQuestion: { fontSize: 19, fontWeight: '800', color: colors.text, marginTop: 4 },
  stepText: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
  answers: { flexDirection: 'row', marginTop: spacing.md },
  answer: { flex: 1, borderRadius: radius.lg, paddingVertical: 12, alignItems: 'center' },
  yes: { backgroundColor: colors.successBg, marginRight: spacing.sm },
  yesText: { color: colors.onSuccess, fontWeight: '800', fontSize: 16 },
  no: { backgroundColor: colors.accent },
  noText: { color: colors.onAccent, fontWeight: '800', fontSize: 16 },
  stopBox: { marginTop: spacing.md, backgroundColor: colors.accentSoft, borderRadius: radius.lg, padding: spacing.md },
  stopTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  okBox: { marginTop: spacing.md, backgroundColor: colors.successSoft, borderRadius: radius.lg, padding: spacing.md },
  okTitle: { fontSize: 17, fontWeight: '800', color: colors.success },
  secondary: { alignSelf: 'flex-start', marginTop: spacing.md, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: colors.primary },
  secondaryText: { color: colors.primary, fontWeight: '700' },
  question: { flexDirection: 'row', marginTop: spacing.md },
  qNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary, color: colors.onPrimary, textAlign: 'center', lineHeight: 28, fontWeight: '800', marginRight: spacing.md },
  qText: { fontSize: 16, fontWeight: '700', color: colors.text },
  qHint: { fontSize: 14, color: colors.muted, marginTop: 2, lineHeight: 20 },
  section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.lg, marginBottom: spacing.sm, fontFamily: fonts.label },
  linkTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
});
