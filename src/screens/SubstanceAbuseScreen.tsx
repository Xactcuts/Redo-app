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
import type { StackScreenProps } from '@react-navigation/stack';
import { useAuth } from '../auth/AuthContext';
import HelplineList from '../components/HelplineList';
import {
  SUBSTANCE_LOG_PRIVACY,
  addEntry,
  deleteEntry,
  deleteLog,
  loadLog,
  type LogEntry,
} from '../data/substanceLog';
import {
  OCCASION_RISK_LIMIT,
  STANDARD_GLASS_INFO,
  SUBSTANCES,
  WEEKLY_RISK_LIMIT,
  substanceFor,
  type SubstanceKey,
} from '../data/substances';
import { SUBSTANCE_LINES } from '../data/support';
import type { RootStackParamList } from '../navigation/types';
import { Steps } from './SelfHelpExercisesScreen';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Substance Abuse'>;
type Tab = 'track' | 'urge';
type Mode = 'used' | 'resisted';

type Entry = {
  id: string;
  substance: string;
  amount: number;
  resisted: boolean;
  intensity: number | null;
  note: string | null;
  createdAt: Date | null;
};

const toEntry = (e: LogEntry): Entry => ({
  id: e.id,
  substance: e.substance,
  amount: e.amount,
  resisted: e.resisted,
  intensity: e.intensity,
  note: e.note,
  createdAt: new Date(e.createdAtMs),
});

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

const URGE_STEPS = [
  { big: '👀', title: 'Lägg märke till suget', text: 'Säg tyst för dig själv: "Nu känner jag ett sug." Du behöver inte göra något åt det just nu.' },
  { big: '🌬️', title: 'Andas lugnt', text: 'Andas in genom näsan i fyra sekunder och ut genom munnen i sex. Gör det några gånger.' },
  { big: '🫀', title: 'Var sitter det i kroppen?', text: 'Känns suget i magen, bröstet, munnen eller händerna? Beskriv det för dig själv – värme, spänning, rastlöshet.' },
  { big: '📈', title: 'Hur starkt är det?', text: 'Ge suget en siffra från 1 till 10. Lägg märke till att siffran ändras om du väntar en stund.' },
  { big: '🌊', title: 'Surfa på vågen', text: 'Ett sug är som en våg: det växer, når en topp och sjunker – oftast inom 15–30 minuter. Följ vågen utan att ge efter.' },
  { big: '🎯', title: 'Välj vad du gör nu', text: 'Drick vatten, ät något, gå ut en stund, ring någon eller gör något med händerna tills vågen har lagt sig.' },
];

const HALT = [
  { emoji: '🍽️', title: 'Hungrig?', text: 'Ät något – blodsockerfall kan kännas som sug.' },
  { emoji: '😤', title: 'Arg eller stressad?', text: 'Rör på dig, skriv av dig eller gör en andningsövning.' },
  { emoji: '🫂', title: 'Ensam?', text: 'Hör av dig till någon, även bara med ett sms.' },
  { emoji: '😴', title: 'Trött?', text: 'Vila en stund. Trötthet gör det svårare att stå emot.' },
];

export default function SubstanceAbuseScreen({ route, navigation }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'track');

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.tabs} accessibilityRole="tablist">
          {([['track', 'Min användning'], ['urge', 'När suget kommer']] as const).map(([key, label]) => (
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

        {tab === 'track' ? <Tracking /> : <Urge onBreathing={() => navigation.navigate('Self-Help Exercises', { exercise: 'breathing' })} />}

        <Text style={styles.sectionTitle}>Stöd och rådgivning</Text>
        <View style={styles.card}>
          <Text style={styles.cardText}>
            Du behöver inte göra det här ensam. Samtalen är anonyma och du bestämmer själv vad du vill berätta.
          </Text>
          <HelplineList lines={SUBSTANCE_LINES} tone="calm" />
        </View>
        <Text style={styles.footer}>
          Om någon har tagit för mycket, är svår att väcka eller andas konstigt – ring 112 direkt.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ---- Min användning ---------------------------------------------------------
function Tracking() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [mode, setMode] = useState<Mode>('used');
  const [substance, setSubstance] = useState<SubstanceKey>('alcohol');
  const [amount, setAmount] = useState(1);
  const [intensity, setIntensity] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [logNote, setLogNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let alive = true;
    loadLog(uid).then((list) => alive && setEntries(list.map(toEntry)));
    return () => {
      alive = false;
    };
  }, [uid]);

  const week = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const same = (entries ?? []).filter((e) => e.createdAt && dayKey(e.createdAt) === dayKey(d));
      const used = same.filter((e) => !e.resisted);
      days.push({
        key: dayKey(d),
        label: i === 0 ? 'Idag' : d.toLocaleDateString('sv-SE', { weekday: 'short' }),
        alcohol: used.filter((e) => e.substance === 'alcohol').reduce((s, e) => s + e.amount, 0),
        anyUse: used.length > 0,
        resisted: same.filter((e) => e.resisted).length,
      });
    }
    const alcoholTotal = days.reduce((s, d) => s + d.alcohol, 0);
    return {
      days,
      alcoholTotal,
      maxDay: Math.max(...days.map((d) => d.alcohol)),
      freeDays: days.filter((d) => !d.anyUse).length,
      resisted: days.reduce((s, d) => s + d.resisted, 0),
    };
  }, [entries]);

  const unit = substanceFor(substance)!;

  async function save() {
    if (saving) return;
    setSaving(true);
    setMessage(null);
    setLogNote(null);
    try {
      const next = await addEntry(uid, {
        substance,
        amount: mode === 'used' ? amount : 0,
        resisted: mode === 'resisted',
        intensity: mode === 'resisted' ? intensity : null,
        note: note.trim() || null,
      });
      setEntries(next.map(toEntry));
      setMessage({
        ok: true,
        text: mode === 'resisted' ? 'Du stod emot suget – det är starkt gjort. 💪' : 'Sparat. Bra att du håller koll.',
      });
      setAmount(1);
      setIntensity(null);
      setNote('');
    } catch {
      setMessage({ ok: false, text: 'Det gick inte att spara. Försök igen.' });
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(e: Entry) {
    Alert.alert('Ta bort?', 'Det går inte att ångra.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Ta bort',
        style: 'destructive',
        onPress: async () => {
          try {
            const next = await deleteEntry(uid, e.id);
            setEntries(next.map(toEntry));
            setLogNote(null);
          } catch {
            setLogNote({ ok: false, text: 'Det gick inte att ta bort raden. Försök igen.' });
          }
        },
      },
    ]);
  }

  function confirmDeleteAll() {
    Alert.alert('Radera hela loggen?', 'Allt du har loggat tas bort från telefonen. Det går inte att ångra.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Radera',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteLog(uid);
            setEntries([]);
            setLogNote({ ok: true, text: 'Loggen är raderad.' });
          } catch {
            setLogNote({ ok: false, text: 'Det gick inte att radera loggen. Försök igen.' });
          }
        },
      },
    ]);
  }

  const overWeekly = week.alcoholTotal >= WEEKLY_RISK_LIMIT;
  const overOccasion = week.maxDay >= OCCASION_RISK_LIMIT;
  const chartMax = Math.max(OCCASION_RISK_LIMIT + 2, week.maxDay);

  return (
    <>
      <View style={styles.card}>
        <View style={styles.segment}>
          {([['used', 'Jag har använt'], ['resisted', 'Jag stod emot ett sug']] as const).map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => {
                setMode(key);
                setMessage(null);
              }}
              style={[styles.segmentItem, mode === key && styles.segmentOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === key }}
            >
              <Text style={[styles.segmentText, mode === key && styles.segmentTextOn]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Vad gäller det?</Text>
        <View style={styles.chips}>
          {SUBSTANCES.map((s) => (
            <Pressable
              key={s.key}
              onPress={() => setSubstance(s.key)}
              style={[styles.chip, substance === s.key && styles.chipOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: substance === s.key }}
              accessibilityLabel={s.label}
            >
              <Text style={[styles.chipText, substance === s.key && styles.chipTextOn]}>{`${s.emoji} ${s.label}`}</Text>
            </Pressable>
          ))}
        </View>

        {mode === 'used' ? (
          <>
            <Text style={styles.label}>Hur mycket?</Text>
            <View style={styles.stepper}>
              <Pressable onPress={() => setAmount((a) => Math.max(1, a - 1))} style={styles.stepButton} accessibilityRole="button" accessibilityLabel="Minska">
                <Text style={styles.stepButtonText}>−</Text>
              </Pressable>
              <Text style={styles.amount} accessibilityLiveRegion="polite">{`${amount} ${amount === 1 ? unit.unitOne : unit.unit}`}</Text>
              <Pressable onPress={() => setAmount((a) => Math.min(50, a + 1))} style={styles.stepButton} accessibilityRole="button" accessibilityLabel="Öka">
                <Text style={styles.stepButtonText}>+</Text>
              </Pressable>
            </View>
            {substance === 'alcohol' && <Text style={styles.hint}>{STANDARD_GLASS_INFO}</Text>}
          </>
        ) : (
          <>
            <Text style={styles.label}>Hur starkt var suget?</Text>
            <View style={styles.chips}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable
                  key={n}
                  onPress={() => setIntensity(n)}
                  style={[styles.dot, intensity === n && styles.chipOn]}
                  accessibilityRole="button"
                  accessibilityLabel={`Styrka ${n} av 5`}
                >
                  <Text style={[styles.chipText, intensity === n && styles.chipTextOn]}>{n}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.hint}>1 = svagt, 5 = väldigt starkt</Text>
          </>
        )}

        <Text style={styles.label}>Anteckning (valfritt)</Text>
        <TextInput
          style={styles.note}
          value={note}
          onChangeText={setNote}
          placeholder={mode === 'used' ? 'Var var du? Hur kändes det innan och efter?' : 'Vad hjälpte dig att stå emot?'}
          placeholderTextColor={colors.muted}
          multiline
          maxLength={500}
        />

        {message && <Text style={[styles.notice, message.ok ? styles.noticeOk : styles.noticeError]}>{message.text}</Text>}

        <Pressable
          onPress={save}
          disabled={saving}
          style={({ pressed }) => [styles.button, pressed && styles.pressed, saving && styles.disabled]}
          accessibilityRole="button"
        >
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Spara</Text>}
        </Pressable>
      </View>

      {/* Veckoöversikt */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Senaste 7 dagarna</Text>
        <View style={styles.stats}>
          <Stat value={`${week.freeDays} av 7`} label="dagar utan intag" />
          <Stat value={String(week.resisted)} label="sug du stod emot" />
          <Stat value={String(week.alcoholTotal)} label="standardglas" />
        </View>
        <View style={styles.chart}>
          {week.days.map((d) => (
            <View key={d.key} style={styles.barCol}>
              <Text style={styles.barValue}>{d.alcohol > 0 ? String(d.alcohol) : d.resisted > 0 ? '💪' : ''}</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    d.alcohol === 0
                      ? (d.anyUse ? styles.barOther : styles.barFree)
                      : [
                          d.alcohol >= OCCASION_RISK_LIMIT ? styles.barRisk : styles.barAlcohol,
                          { height: `${Math.min(100, (d.alcohol / chartMax) * 100)}%` },
                        ],
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{d.label}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.hint}>Staplarna visar alkohol i standardglas. Grön = dag utan något intag.</Text>
        {(overWeekly || overOccasion) && (
          <View style={styles.gentle}>
            <Text style={styles.gentleText}>
              {`${
                overWeekly
                  ? `Den här veckan blev det ${week.alcoholTotal} standardglas.`
                  : `Någon dag blev det ${week.maxDay} standardglas.`
              } Socialstyrelsen räknar ${WEEKLY_RISK_LIMIT} standardglas i veckan, eller ${OCCASION_RISK_LIMIT} vid samma tillfälle, som en nivå där risken för hälsan ökar. Vill du prata med någon om det? Alkoholhjälpen (020-84 44 48, helgfria vardagar) är anonym.`}
            </Text>
          </View>
        )}
      </View>

      {/* Historik */}
      <Text style={styles.sectionTitle}>Historik</Text>
      {logNote && <Text style={[styles.notice, styles.noticeTop, logNote.ok ? styles.noticeOk : styles.noticeError]}>{logNote.text}</Text>}
      {entries === null ? (
        <ActivityIndicator color={colors.primary} style={styles.loading} />
      ) : entries.length === 0 ? (
        <Text style={styles.muted}>Inget loggat än.</Text>
      ) : (
        entries.slice(0, 30).map((e) => {
          const s = substanceFor(e.substance);
          const title = e.resisted
            ? `Stod emot sug – ${s?.label ?? 'okänt'}${e.intensity ? ` (styrka ${e.intensity}/5)` : ''}`
            : `${s?.label ?? 'Okänt'} · ${e.amount} ${e.amount === 1 ? s?.unitOne ?? '' : s?.unit ?? ''}`;
          return (
            <Pressable
              key={e.id}
              onLongPress={() => confirmDelete(e)}
              style={({ pressed }) => [styles.entry, pressed && styles.pressed]}
              accessibilityHint="Håll inne för att ta bort"
            >
              <Text style={styles.entryEmoji}>{e.resisted ? '💪' : s?.emoji ?? '•'}</Text>
              <View style={styles.flex}>
                <Text style={styles.entryTitle}>{title}</Text>
                <Text style={styles.entryTime}>
                  {e.createdAt
                    ? e.createdAt.toLocaleString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
                    : 'nyss'}
                </Text>
                {e.note ? <Text style={styles.entryNote}>{e.note}</Text> : null}
              </View>
            </Pressable>
          );
        })
      )}
      <Text style={styles.privacy}>{SUBSTANCE_LOG_PRIVACY}</Text>
      {entries !== null && entries.length > 0 && (
        <Pressable
          onPress={confirmDeleteAll}
          style={({ pressed }) => [styles.erase, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Radera hela loggen"
        >
          <Text style={styles.eraseText}>Radera hela loggen</Text>
        </Pressable>
      )}
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ---- När suget kommer ---------------------------------------------------------
function Urge({ onBreathing }: { onBreathing: () => void }) {
  const styles = useStyles(makeStyles);
  return (
    <>
      <View style={[styles.card, styles.hero]}>
        <Text style={styles.heroTitle}>Suget går över 🌊</Text>
        <Text style={styles.heroText}>
          Ett sug känns ofta som att det kommer att växa för evigt – men det gör det inte. Den här övningen hjälper dig
          att vänta ut det.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Surfa på suget</Text>
      <Steps steps={URGE_STEPS} doneText="Bra jobbat. Hur starkt är suget nu jämfört med när du började?" />

      <Text style={styles.sectionTitle}>HALT – kolla läget</Text>
      <View style={styles.card}>
        <Text style={styles.cardText}>Sug kommer ofta när något av de här är sant. Vad stämmer på dig just nu?</Text>
        {HALT.map((h) => (
          <View key={h.title} style={styles.halt}>
            <Text style={styles.haltEmoji}>{h.emoji}</Text>
            <View style={styles.flex}>
              <Text style={styles.haltTitle}>{h.title}</Text>
              <Text style={styles.cardText}>{h.text}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Spola filmen framåt ⏩</Text>
        <Text style={styles.cardText}>
          Tänk dig inte bara de första minuterna, utan hela kvällen och morgonen efter. Hur känns det i kroppen? Vad
          händer med det du har planerat? Jämför med hur det känns om du låter bli i kväll.
        </Text>
      </View>

      <Pressable onPress={onBreathing} style={({ pressed }) => [styles.card, styles.link, pressed && styles.pressed]} accessibilityRole="button">
        <Text style={styles.haltEmoji}>🌬️</Text>
        <Text style={[styles.haltTitle, styles.flex]}>Fyrkantsandning</Text>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
    </>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, fontWeight: '600', fontSize: 14 },
  tabTextOn: { color: colors.text, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.headingSoft },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 21 },
  hero: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  heroTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  heroText: { fontSize: 15, color: colors.text, opacity: 0.8, marginTop: 6, lineHeight: 22 },
  sectionTitle: { fontSize: 17, color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.headingSoft },
  segment: { flexDirection: 'row', backgroundColor: colors.background, borderRadius: radius.md, padding: 4 },
  segmentItem: { flex: 1, paddingVertical: 10, borderRadius: radius.sm, alignItems: 'center' },
  segmentOn: { backgroundColor: colors.primary },
  segmentText: { fontSize: 13, fontWeight: '600', color: colors.muted },
  segmentTextOn: { color: colors.onPrimary },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginTop: spacing.lg, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, color: colors.text },
  chipTextOn: { color: colors.onPrimary, fontWeight: '600' },
  dot: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  stepButtonText: { fontSize: 26, color: colors.primary, fontWeight: '600', marginTop: -2 },
  amount: { fontSize: 20, fontWeight: '700', color: colors.text },
  hint: { fontSize: 12, color: colors.muted, marginTop: spacing.sm, lineHeight: 17 },
  note: { minHeight: 70, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, padding: 12, fontSize: 15, color: colors.text, backgroundColor: colors.background, textAlignVertical: 'top' },
  notice: { fontSize: 14, borderRadius: radius.sm, padding: 12, marginTop: spacing.md, lineHeight: 20 },
  noticeOk: { color: colors.success, backgroundColor: colors.successSoft },
  noticeError: { color: colors.dangerText, backgroundColor: colors.dangerSoft },
  noticeTop: { marginTop: 0, marginBottom: spacing.md },
  privacy: { fontSize: 14, color: colors.text, marginTop: spacing.md, lineHeight: 20, fontWeight: '600' },
  erase: { alignSelf: 'center', paddingVertical: spacing.md, marginTop: spacing.sm },
  eraseText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 15, alignItems: 'center', marginTop: spacing.lg },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.6 },
  stats: { flexDirection: 'row', marginTop: spacing.md, gap: 8 },
  stat: { flex: 1, backgroundColor: colors.background, borderRadius: radius.md, padding: 10, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 11, color: colors.muted, textAlign: 'center', marginTop: 2 },
  chart: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg },
  barCol: { flex: 1, alignItems: 'center' },
  barValue: { fontSize: 12, fontWeight: '700', color: colors.text, height: 18 },
  barTrack: { width: 22, height: 80, borderRadius: 11, backgroundColor: colors.background, justifyContent: 'flex-end', overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 11 },
  barFree: { height: 8, backgroundColor: colors.successBg },
  barAlcohol: { backgroundColor: colors.primary },
  barRisk: { backgroundColor: colors.accent },
  barOther: { height: 8, backgroundColor: colors.border },
  barLabel: { fontSize: 11, color: colors.muted, marginTop: 6, textTransform: 'capitalize' },
  gentle: { marginTop: spacing.md, backgroundColor: colors.accentSoft, borderRadius: radius.sm, padding: 12, borderWidth: 1, borderColor: colors.border },
  gentleText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  muted: { color: colors.muted, fontSize: 14 },
  loading: { marginTop: spacing.md },
  entry: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm },
  entryEmoji: { fontSize: 24, marginRight: spacing.md },
  entryTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  entryTime: { fontSize: 12, color: colors.muted, marginTop: 2 },
  entryNote: { fontSize: 14, color: colors.text, marginTop: 6, lineHeight: 20 },
  halt: { flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.md },
  haltEmoji: { fontSize: 24, width: 40 },
  haltTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  link: { flexDirection: 'row', alignItems: 'center' },
  chevron: { fontSize: 24, color: colors.primary, marginLeft: spacing.sm },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 18 },
});
