import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import {
  answeredCount,
  loadAnswers,
  READINESS_QUESTIONS,
  readinessMessage,
  readinessScore,
  saveAnswers,
  type Answer,
  type ReadinessAnswers,
  type ReadinessQuestion,
} from '../data/readiness';
import { LockedLinkHint } from './RequireTier';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

const TOTAL = READINESS_QUESTIONS.length;

/**
 * Beredskapsnivå på startsidan: en mätare med sju delar och "X / 7". Frågorna fälls ut vid tryck,
 * så att startsidan förblir kort. Svaren sparas bara på telefonen. Inga röda färger vid lågt resultat.
 */
export default function ReadinessCheck({ onOpen }: { onOpen: (target: ReadinessQuestion['target']) => void }) {
  const styles = useStyles(makeStyles);
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [answers, setAnswers] = useState<ReadinessAnswers>({});
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    loadAnswers(uid).then((a) => alive && setAnswers(a));
    return () => {
      alive = false;
    };
  }, [uid]);

  const answer = (id: string, value: Answer) => {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    saveAnswers(uid, next).catch(() => {});
  };

  const score = readinessScore(answers);
  const done = answeredCount(answers) === TOTAL;

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <Text style={styles.label}>Beredskapsnivå</Text>
        <Text style={styles.score} accessibilityLabel={`${score} av ${TOTAL}`}>{`${score} / ${TOTAL}`}</Text>
      </View>
      <View style={styles.meter} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: TOTAL, now: score }}>
        {READINESS_QUESTIONS.map((q, i) => (
          <View key={q.id} style={[styles.segment, i < score && styles.segmentOn]} />
        ))}
      </View>
      <Text style={styles.message}>
        {done ? readinessMessage(score) : 'Sju snabba frågor om hur redo du är för en vecka på egen hand.'}
      </Text>

      {done && (
        <Pressable onPress={() => onOpen({ route: 'Mental Health', params: { topic: 'worldWorry' } })} style={({ pressed }) => [styles.fix, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.worryText}>Känns det här oroande? Läs om oro för omvärlden ›</Text>
        </Pressable>
      )}
      {score === TOTAL && (
        <Pressable onPress={() => onOpen({ route: 'Volunteering' })} style={({ pressed }) => [styles.fix, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.fixText}>Du är redo – hitta din roll →</Text>
          <LockedLinkHint route="Volunteering" />
        </Pressable>
      )}

      <Pressable
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <Text style={styles.toggleText}>{open ? 'Dölj frågorna' : done ? 'Visa mina svar' : 'Gör beredskapskollen'}</Text>
      </Pressable>

      {open &&
        READINESS_QUESTIONS.map((q, i) => {
          const a = answers[q.id];
          return (
            <View key={q.id} style={styles.question}>
              <Text style={styles.qText}>{`${i + 1}. ${q.text}`}</Text>
              <View style={styles.answers}>
                {(['yes', 'no'] as const).map((v) => (
                  <Pressable
                    key={v}
                    onPress={() => answer(q.id, v)}
                    style={[styles.answer, a === v && styles.answerOn]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: a === v }}
                    accessibilityLabel={`${v === 'yes' ? 'Ja' : 'Nej'}: ${q.text}`}
                  >
                    <Text style={[styles.answerText, a === v && styles.answerTextOn]}>{v === 'yes' ? 'Ja' : 'Nej'}</Text>
                  </Pressable>
                ))}
              </View>
              {a === 'no' && (
                <Pressable onPress={() => onOpen(q.target)} style={({ pressed }) => [styles.fix, pressed && styles.pressed]} accessibilityRole="button">
                  <Text style={styles.fixText}>{`${q.fix} ›`}</Text>
                  <LockedLinkHint route={q.target.route} />
                </Pressable>
              )}
            </View>
          );
        })}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
      borderTopWidth: 4,
      borderTopColor: colors.accent,
      marginBottom: spacing.md,
    },
    headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    label: { fontFamily: fonts.label, fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase', color: colors.text },
    score: { fontFamily: fonts.display, fontSize: 28, color: colors.text },
    meter: { flexDirection: 'row', gap: 4, marginTop: spacing.sm },
    segment: { flex: 1, height: 10, borderRadius: 2, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border },
    segmentOn: { backgroundColor: colors.primary, borderColor: colors.primary },
    message: { fontSize: 14, color: colors.muted, marginTop: spacing.sm, lineHeight: 20 },
    toggle: { marginTop: spacing.sm, paddingVertical: 6, alignSelf: 'flex-start' },
    toggleText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
    question: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
    qText: { fontSize: 15, color: colors.text, lineHeight: 21 },
    answers: { flexDirection: 'row', gap: 8, marginTop: spacing.sm },
    answer: { paddingVertical: 8, paddingHorizontal: 22, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
    answerOn: { backgroundColor: colors.primary, borderColor: colors.primary },
    answerText: { color: colors.text, fontWeight: '700' },
    answerTextOn: { color: colors.onPrimary },
    fix: { marginTop: spacing.sm, paddingVertical: 4 },
    worryText: { color: colors.primary, fontWeight: '600', fontSize: 14 },
    fixText: { color: colors.accentText, fontWeight: '700', fontSize: 14 },
    pressed: { opacity: 0.7 },
  });
