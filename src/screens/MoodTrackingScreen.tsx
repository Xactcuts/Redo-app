import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import type { StackScreenProps } from '@react-navigation/stack';
import { db } from '../../firebaseConfig';
import { useAuth } from '../auth/AuthContext';
import { withAuth } from '../components/RequireAuth';
import { EMOTIONS, MOODS, MOOD_TAGS, emotionFor, moodFor, type EmotionKey } from '../data/moods';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Mood Tracking'>;

type Entry = {
  id: string;
  value: number | null;
  emotion: string | null;
  tags: string[];
  note: string | null;
  createdAt: Date | null;
};

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export default withAuth(MoodTrackingScreen, 'föra humördagbok');

function MoodTrackingScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const [value, setValue] = useState<number | null>(null);
  const [emotion, setEmotion] = useState<EmotionKey | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users', user.uid, 'moods'), orderBy('createdAt', 'desc'), limit(60));
    return onSnapshot(
      q,
      (snap) => {
        setLoadError(false);
        setEntries(
          snap.docs.map((d) => {
            const data = d.data({ serverTimestamps: 'estimate' });
            return {
              id: d.id,
              value: typeof data.value === 'number' ? data.value : null,
              emotion: data.emotion ?? null,
              tags: Array.isArray(data.tags) ? data.tags : [],
              note: data.note ?? null,
              createdAt: data.createdAt?.toDate?.() ?? null,
            };
          }),
        );
      },
      () => setLoadError(true),
    );
  }, [user]);

  // Genomsnitt per dag för de senaste sju dagarna.
  const week = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const same = (entries ?? []).filter(
        (e) => e.value !== null && e.createdAt && dayKey(e.createdAt) === dayKey(d),
      );
      const avg = same.length ? same.reduce((s, e) => s + (e.value ?? 0), 0) / same.length : null;
      days.push({ key: dayKey(d), label: i === 0 ? 'Idag' : d.toLocaleDateString('sv-SE', { weekday: 'short' }), avg });
    }
    return days;
  }, [entries]);

  function toggleTag(tag: string) {
    setTags((t) => (t.includes(tag) ? t.filter((x) => x !== tag) : [...t, tag]));
  }

  const canSave = value !== null || emotion !== null;

  async function save() {
    if (!user || !canSave || saving) return;
    setSaving(true);
    setMessage(null);
    try {
      await addDoc(collection(db, 'users', user.uid, 'moods'), {
        value,
        emotion,
        tags,
        note: note.trim() || null,
        createdAt: serverTimestamp(),
      });
      navigation.goBack();
    } catch {
      setMessage({ ok: false, text: 'Det gick inte att spara just nu. Försök igen om en stund.' });
      setSaving(false);
    }
  }

  function confirmDelete(entry: Entry) {
    if (!user) return;
    Alert.alert('Ta bort incheckningen?', 'Det går inte att ångra.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Ta bort',
        style: 'destructive',
        onPress: () => deleteDoc(doc(db, 'users', user.uid, 'moods', entry.id)).catch(() =>
          Alert.alert('Kunde inte ta bort', 'Försök igen om en stund.'),
        ),
      },
    ]);
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Ny incheckning */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Hur mår du?</Text>
          <View style={styles.moods}>
            {MOODS.map((m) => {
              const selected = value === m.value;
              return (
                <Pressable
                  key={m.value}
                  onPress={() => setValue(m.value)}
                  style={[styles.mood, selected && styles.moodSelected]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={m.label}
                >
                  <Text style={styles.moodEmoji}>{m.emoji}</Text>
                  <Text style={[styles.moodLabel, selected && styles.moodLabelSelected]}>{m.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Vilken känsla stämmer bäst?</Text>
          <View style={styles.tags}>
            {EMOTIONS.map((e) => {
              const on = emotion === e.key;
              return (
                <Pressable
                  key={e.key}
                  onPress={() => setEmotion(on ? null : e.key)}
                  style={[styles.tag, styles.emotion, on && styles.tagOn]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={e.label}
                >
                  <Text style={[styles.tagText, on && styles.tagTextOn]}>
                    {e.emoji} {e.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Vad påverkar dig? (valfritt)</Text>
          <View style={styles.tags}>
            {MOOD_TAGS.map((t) => {
              const on = tags.includes(t);
              return (
                <Pressable
                  key={t}
                  onPress={() => toggleTag(t)}
                  style={[styles.tag, on && styles.tagOn]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                >
                  <Text style={[styles.tagText, on && styles.tagTextOn]}>{t}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Anteckning (valfritt)</Text>
          <TextInput
            style={styles.note}
            value={note}
            onChangeText={setNote}
            placeholder="Vad har hänt idag? Vad tänker du på?"
            placeholderTextColor={colors.muted}
            multiline
            maxLength={1000}
          />

          {message && (
            <Text style={[styles.notice, message.ok ? styles.noticeOk : styles.noticeError]}>{message.text}</Text>
          )}

          <Pressable
            onPress={save}
            disabled={!canSave || saving}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              (!canSave || saving) && styles.buttonDisabled,
            ]}
            accessibilityRole="button"
          >
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Spara incheckning</Text>}
          </Pressable>
        </View>

        {/* Veckoöversikt */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Senaste veckan</Text>
          <View style={styles.chart}>
            {week.map((d) => {
              const mood = d.avg !== null ? moodFor(d.avg) : undefined;
              return (
                <View key={d.key} style={styles.barCol}>
                  <Text style={styles.barEmoji}>{mood?.emoji ?? ' '}</Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.bar,
                        d.avg === null
                          ? styles.barEmpty
                          : { height: `${(d.avg / 5) * 100}%`, backgroundColor: mood?.color ?? colors.primary },
                      ]}
                    />
                  </View>
                  <Text style={styles.barLabel}>{d.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Historik */}
        <Text style={styles.sectionTitle}>Historik</Text>
        {loadError ? (
          <Text style={styles.muted}>Kunde inte hämta historiken just nu.</Text>
        ) : entries === null ? (
          <ActivityIndicator color={colors.primary} style={styles.loading} />
        ) : entries.length === 0 ? (
          <Text style={styles.muted}>Inga incheckningar än. Din första hamnar här.</Text>
        ) : (
          entries.map((e) => {
            const m = moodFor(e.value);
            const em = emotionFor(e.emotion);
            const title = [m?.label, em ? `${em.emoji} ${em.label}` : null].filter(Boolean).join(' · ');
            return (
              <Pressable
                key={e.id}
                onLongPress={() => confirmDelete(e)}
                style={({ pressed }) => [styles.entry, pressed && styles.entryPressed]}
                accessibilityHint="Håll inne för att ta bort"
              >
                <Text style={styles.entryEmoji}>{m?.emoji ?? em?.emoji ?? '•'}</Text>
                <View style={styles.flex}>
                  <Text style={styles.entryTitle}>{title || '—'}</Text>
                  <Text style={styles.entryTime}>
                    {e.createdAt
                      ? e.createdAt.toLocaleString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
                      : 'nyss'}
                  </Text>
                  {e.tags.length > 0 && (
                    <View style={styles.entryTags}>
                      {e.tags.map((t) => (
                        <Text key={t} style={styles.entryTag}>{t}</Text>
                      ))}
                    </View>
                  )}
                  {e.note ? <Text style={styles.entryNote}>{e.note}</Text> : null}
                </View>
              </Pressable>
            );
          })
        )}
        {entries && entries.length > 0 && <Text style={styles.hint}>Håll inne på en incheckning för att ta bort den.</Text>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  cardTitle: { fontSize: 20, color: colors.text, fontFamily: fonts.headingSoft },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginTop: spacing.lg, marginBottom: spacing.sm },
  moods: { flexDirection: 'row', marginTop: spacing.md },
  mood: { flex: 1, alignItems: 'center', paddingVertical: 10, marginHorizontal: 3, borderRadius: radius.md, borderWidth: 1, borderColor: 'transparent' },
  moodSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  moodEmoji: { fontSize: 32 },
  moodLabel: { fontSize: 12, color: colors.muted, marginTop: 4 },
  moodLabelSelected: { color: colors.primary, fontWeight: '700' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background },
  tagOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  tagText: { fontSize: 13, color: colors.text },
  tagTextOn: { color: colors.onPrimary, fontWeight: '600' },
  emotion: { paddingHorizontal: 14, paddingVertical: 9 },
  note: {
    minHeight: 90,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.background,
    textAlignVertical: 'top',
  },
  notice: { fontSize: 14, borderRadius: radius.sm, padding: 12, marginTop: spacing.md, lineHeight: 20 },
  noticeOk: { color: colors.success, backgroundColor: colors.successSoft },
  noticeError: { color: colors.dangerText, backgroundColor: colors.dangerSoft },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 15, alignItems: 'center', marginTop: spacing.lg },
  buttonPressed: { backgroundColor: colors.primaryPressed },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  chart: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  barCol: { flex: 1, alignItems: 'center' },
  barEmoji: { fontSize: 16, height: 22 },
  barTrack: { width: 22, height: 90, borderRadius: 11, backgroundColor: colors.background, justifyContent: 'flex-end', overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 11 },
  barEmpty: { height: 6, backgroundColor: colors.border },
  barLabel: { fontSize: 11, color: colors.muted, marginTop: 6, textTransform: 'capitalize' },
  sectionTitle: { fontSize: 17, color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.headingSoft },
  muted: { color: colors.muted, fontSize: 14 },
  loading: { marginTop: spacing.md },
  entry: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  entryPressed: { opacity: 0.7 },
  entryEmoji: { fontSize: 28, marginRight: spacing.md },
  entryTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  entryTime: { fontSize: 12, color: colors.muted, marginTop: 2 },
  entryTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  entryTag: { fontSize: 12, color: colors.primary, backgroundColor: colors.primarySoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  entryNote: { fontSize: 14, color: colors.text, marginTop: 8, lineHeight: 20 },
  hint: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.sm },
});
