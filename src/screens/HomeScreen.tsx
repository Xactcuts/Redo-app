import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import type { StackScreenProps } from '@react-navigation/stack';
import { useAuth } from '../auth/AuthContext';
import HelplineList from '../components/HelplineList';
import FeedbackButton from '../components/FeedbackButton';
import SafeButton from '../components/SafeButton';
import ReadinessCheck from '../components/ReadinessCheck';
import RedoLogo from '../components/RedoLogo';
import { LoginPrompt } from '../components/RequireAuth';
import { MOODS, emotionFor, moodFor } from '../data/moods';
import { HELPLINES } from '../data/support';
import { loadDvHidden } from '../data/domesticViolence';
import type { RootStackParamList } from '../navigation/types';
import { useEntitlement } from '../access/EntitlementContext';
import { requiredTier, TIER_LABEL, type Route } from '../access/tiers';
import { TierBadge } from '../components/RequireTier';
import { type Colors, radius, spacing, cardShadow, DISPLAY_MAX_SCALE, displayLineHeight, font, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type MoodEntry = { id: string; value: number | null; emotion: string | null; createdAt: Date | null };

type Props = StackScreenProps<RootStackParamList, 'Home'>;

type Tool = {
  emoji: string;
  title: string;
  text: string;
  /** Skärmen verktyget öppnar. Låsta verktyg öppnas också – skärmen visar då vilken nivå som krävs. */
  route: Route;
};

/** Färg på kortens toppkant i de skarpa grupperna (REDO_TEMA.md avsnitt 3). */
type Edge = 'dangerLine' | 'accent' | 'success' | 'info';

export type ToolGroup = {
  /** Rubriken skrivs med vanlig skiftläge – skarpa grupper visas med versaler. */
  title: string;
  subtitle: string;
  /** Skarp: mono-etikett med versaler och färgad toppkant. Mjuk: Barlow utan versaler och utan kant. */
  tone: 'sharp' | 'soft';
  edge?: Edge;
  tools: Tool[];
};

// Snabbval till de vanligaste områdena i avsnittet Psykisk ohälsa.
const MH_SHORTCUTS = [
  { id: 'anxiety', emoji: '🌪️', label: 'Ångest' },
  { id: 'depression', emoji: '🌧️', label: 'Nedstämdhet' },
  { id: 'stress', emoji: '🔋', label: 'Stress' },
  { id: 'sleep', emoji: '😴', label: 'Sömn' },
  { id: 'panic', emoji: '💓', label: 'Panik' },
  { id: 'suicidal', emoji: '🆘', label: 'Självmordstankar' },
];

// Startsidans grupper (beslut 2026-12-02, se CLAUDE.md). Nya moduler läggs i rätt grupp när de byggs.
// Alla skärmar i Akut hjälp ligger i ALWAYS_FREE och får aldrig låsas.
export const TOOL_GROUPS: ToolGroup[] = [
  {
    title: 'Akut hjälp',
    subtitle: 'När det gäller – här och nu',
    tone: 'sharp',
    edge: 'dangerLine',
    tools: [
      { emoji: '🛟', title: 'Krisstöd & säkerhetsplan', text: 'När det känns som allra svårast', route: 'Vulnerability' },
      { emoji: '🤝', title: 'Hjälp någon annan', text: 'Orolig för någon? Så stöttar du någon med tankar på att ta sitt liv', route: 'Help Someone' },
      { emoji: '⛑️', title: 'Första hjälpen', text: 'Så hjälper du någon som mår dåligt eller är i fara', route: 'First Aid' },
      { emoji: '❤️', title: 'HLR', text: 'Guider, takthållare och kunskapstest', route: 'CPR' },
      { emoji: '🌙', title: 'Håll mig i handen', text: 'Trygghetslarm när du går ensam – siren, 112 och din position', route: 'Walk Safe' },
      { emoji: '🆔', title: 'Nödkort', text: 'Allergier, läkemedel och anhöriga – att visa för räddningspersonal', route: 'ICE Card' },
    ],
  },
  {
    title: 'Må bättre',
    subtitle: 'Små steg för ett bättre mående',
    tone: 'soft',
    tools: [
      { emoji: '📈', title: 'Humördagbok', text: 'Taggar, anteckningar och veckoöversikt', route: 'Mood Tracking' },
      { emoji: '🧘', title: 'Självhjälpsövningar', text: 'Andning, meditation, jordning, avslappning', route: 'Self-Help Exercises' },
      { emoji: '🍃', title: 'Hantera stress', text: 'Stresskollen, återhämtning och sömn', route: 'Stress Management' },
      { emoji: '📚', title: 'Lär dig mer', text: 'Artiklar om ångest, sömn, sorg och mer', route: 'Educational Resources' },
    ],
  },
  {
    title: 'Relationer',
    subtitle: 'Dina närmaste, ensamhet, konflikter och beroende',
    tone: 'soft',
    tools: [
      { emoji: '💞', title: 'Min trygga krets', text: 'Dina närmaste ett tryck bort – ring eller be dem ringa dig', route: 'Safe Circle' },
      { emoji: '🤝', title: 'Känner du dig ensam?', text: 'Prata anonymt och hitta gemenskap', route: 'Loneliness' },
      { emoji: '🕊️', title: 'Hantera konflikter', text: 'Svåra samtal, jag-budskap och pauser', route: 'Conflict Resolution' },
      { emoji: '🌱', title: 'Alkohol & droger', text: 'Håll koll och hantera suget', route: 'Substance Abuse' },
      { emoji: '🏠', title: 'Våld i nära relationer', text: 'Tecken, säkerhetsplan och stöd – du är inte ensam', route: 'Domestic Violence' },
    ],
  },
  {
    title: 'Hem och beredskap',
    subtitle: 'Klara en vecka på egen hand',
    tone: 'sharp',
    edge: 'accent',
    tools: [
      { emoji: '👨‍👩‍👧', title: 'Familjens krisplan', text: 'Mötesplats, telefonnummer och vem som hämtar barnen', route: 'Family Plan' },
      { emoji: '🎒', title: 'Hemberedskap', text: 'Checklista, kalkylator, strömavbrott, långvarig kris, larm och skyddsrum', route: 'Home Preparedness' },
      { emoji: '🚰', title: 'Vatten i kris', text: 'Närmaste tappställe, vattenkiosk och nödvattenstation – med karta och vägbeskrivning', route: 'Water Crisis' },
      { emoji: '🔥', title: 'Brand i hemmet', text: 'Rädda, varna, larma, släck – och en plan för att ta sig ut', route: 'Home Fire' },
      { emoji: '🚗', title: 'Bilen på vintern', text: 'Packa bilen, få stopp eller bli stående länge i kyla', route: 'Winter Car' },
      { emoji: '⛈️', title: 'Väder och natur', text: 'Storm, översvämning, skogsbrand, värmebölja, snöoväder och fästingar', route: 'Natural Hazards' },
      { emoji: '🛣️', title: 'På vägen', text: 'Trafikolycka och viltolycka – stanna, varna, larma, rädda', route: 'Road Safety' },
      { emoji: '🛡️', title: 'Bedrägerier', text: 'Bluffsamtal, falska sms och BankID – och vad du gör om du blivit lurad', route: 'Scams' },
    ],
  },
  {
    title: 'Friluftsliv',
    subtitle: 'På fjället, till sjöss och på isen',
    tone: 'sharp',
    edge: 'success',
    tools: [
      { emoji: '🏔️', title: 'Fjällsäkerhet', text: 'Larma fjällräddningen, din position på fjällkartan och fjällvett', route: 'Mountain Safety' },
      { emoji: '🧭', title: 'Gå vilse', text: 'Stanna, larma och syns – med ett barnläge att läsa tillsammans', route: 'Lost' },
      { emoji: '⚓', title: 'Sjöräddning', text: 'Larma, visa din position och MAYDAY på VHF', route: 'Sea Rescue' },
      { emoji: '🧊', title: 'Isvett', text: 'Säker på isen – och om du eller någon annan går igenom', route: 'Ice Safety' },
      { emoji: '🌲', title: 'Allemansrätten', text: 'Vad du får göra i naturen – och hur du eldar säkert', route: 'Right Of Access' },
    ],
  },
  {
    title: 'Barn och unga',
    subtitle: 'Stöd, samtal och känslor',
    tone: 'soft',
    tools: [
      { emoji: '🧸', title: 'Stöd för barn och unga', text: 'Ring, chatta, trygg på nätet och gör en trygghetsplan', route: 'Child Support' },
      { emoji: '🌈', title: 'Känsloövningar', text: 'Hitta, förstå och säga hur du känner', route: 'Emotion Exercises' },
      { emoji: '👪', title: 'Barn i kris – för vuxna', text: 'Prata med barn om kris, sorg och skilsmässa – och vart du vänder dig om du är orolig', route: 'Parent Support' },
    ],
  },
  {
    title: 'Arbete och ledarskap',
    subtitle: 'För chefer, kollegor och företagare',
    tone: 'sharp',
    edge: 'info',
    tools: [
      { emoji: '🧭', title: 'Hållbart ledarskap', text: 'Trygga team och beslutsverktyg', route: 'Leadership Strategies' },
      { emoji: '🦺', title: 'Före och efter arbetet', text: 'Fem steg innan, briefing, debriefing och säkerhetsverktyg', route: 'Work Safety' },
      { emoji: '🫂', title: 'Krishantering', text: 'Stötta någon efter en traumatisk händelse – som medmänniska, kollega eller chef', route: 'Crisis Management' },
      { emoji: '📣', title: 'Visselblåsning', text: 'Dina rättigheter och egen dokumentation', route: 'Whistleblower' },
    ],
  },
  {
    title: 'Totalförsvaret',
    subtitle: 'Din roll när det gäller',
    tone: 'sharp',
    edge: 'accent',
    tools: [
      { emoji: '📡', title: 'Lägesbild', text: 'Följ läget just nu – myndigheter först, sedan flyg i realtid', route: 'Situation' },
      { emoji: '📢', title: 'VMA och Hesa Fredrik', text: 'Lyssna på signalerna och se när nästa provlarm är', route: 'Warning Signals' },
      { emoji: '🛡️', title: 'Skyddsrum och stanna inne', text: 'Vad du gör vid VMA och var du hittar närmaste skyddsrum', route: 'Shelter' },
      { emoji: '🔎', title: 'Källkritik', text: 'Kolla innan du delar – varningstecken och pålitliga källor', route: 'Source Criticism' },
      { emoji: '👁️', title: 'Rapportera det som avviker', text: 'Drönare, misstänkt till sjöss eller försök att värva dig', route: 'Report Deviation' },
      { emoji: '🎖️', title: 'Totalförsvarsplikt', text: 'Värnplikt, civilplikt och "Är jag krigsplacerad?"', route: 'Total Defence' },
      { emoji: '🤝', title: 'Hitta din roll', text: 'Frivilliga organisationer där du gör skillnad', route: 'Volunteering' },
    ],
  },
];

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return 'God natt';
  if (h < 10) return 'God morgon';
  if (h < 17) return 'Hej';
  return 'God kväll';
}

function timeAgo(d: Date | null) {
  if (!d) return 'nyss';
  const min = Math.round((Date.now() - d.getTime()) / 60000);
  if (min < 1) return 'nyss';
  if (min < 60) return `${min} min sedan`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} tim sedan`;
  return d.toLocaleDateString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short' });
}

export default function HomeScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const { hasAccess } = useEntitlement();
  const [saving, setSaving] = useState<number | null>(null);
  const [savedValue, setSavedValue] = useState<number | null>(null);
  const [moodError, setMoodError] = useState<string | null>(null);
  // Diskret läge (modul 40): Våld i nära relationer kan döljas från startsidan i Inställningar.
  const [dvHidden, setDvHidden] = useState(false);
  useEffect(() => {
    const check = () => {
      loadDvHidden().then(setDvHidden);
    };
    check();
    return navigation.addListener('focus', check);
  }, [navigation]);
  const [recent, setRecent] = useState<MoodEntry[] | null>(null);
  const [recentError, setRecentError] = useState(false);

  const [now, setNow] = useState(() => new Date());

  // Hälsningen och datumet följer klockan: uppdateras när appen eller startsidan visas igen,
  // och varje minut medan startsidan är öppen.
  useEffect(() => {
    const tick = () => setNow(new Date());
    const appSub = AppState.addEventListener('change', (s) => s === 'active' && tick());
    const unfocus = navigation.addListener('focus', tick);
    const timer = setInterval(tick, 60000);
    return () => {
      appSub.remove();
      unfocus();
      clearInterval(timer);
    };
  }, [navigation]);

  const name = user?.displayName || user?.email?.split('@')[0] || '';
  const today = now.toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' });

  // Senaste incheckningarna, uppdateras direkt när en ny sparas.
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users', user.uid, 'moods'), orderBy('createdAt', 'desc'), limit(7));
    return onSnapshot(
      q,
      (snap) => {
        setRecentError(false);
        setRecent(
          snap.docs.map((d) => {
            const data = d.data({ serverTimestamps: 'estimate' });
            return {
              id: d.id,
              value: typeof data.value === 'number' ? data.value : null,
              emotion: data.emotion ?? null,
              createdAt: data.createdAt?.toDate?.() ?? null,
            };
          }),
        );
      },
      () => setRecentError(true),
    );
  }, [user]);

  async function saveMood(value: number) {
    if (!user || saving) return;
    setSaving(value);
    setMoodError(null);
    try {
      await addDoc(collection(db, 'users', user.uid, 'moods'), {
        value,
        createdAt: serverTimestamp(),
      });
      setSavedValue(value);
    } catch {
      setMoodError('Det gick inte att spara just nu. Försök igen om en stund.');
    } finally {
      setSaving(null);
    }
  }

  const savedMood = MOODS.find((m) => m.value === savedValue);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {/* Gul remsa – bara på startsidan */}
      <View style={styles.strip}>
        <Text style={styles.stripText}>TOTALFÖRSVARET BÖRJAR HEMMA</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topBar}>
          <View style={styles.flex}>
            <RedoLogo />
          </View>
          <Pressable
            onPress={() => navigation.navigate('Crisis Resources')}
            style={({ pressed }) => [styles.sosPill, pressed && styles.moodPressed]}
            accessibilityRole="button"
            accessibilityLabel="SOS – akut hjälp"
          >
            <Text style={styles.sosPillText}>SOS</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Settings')}
            style={styles.signOut}
            accessibilityRole="button"
            accessibilityLabel="Inställningar"
          >
            <Text style={styles.signOutText}>⚙️</Text>
          </Pressable>
        </View>

        <View style={styles.header}>
          <Text style={styles.date}>{today}</Text>
          <Text style={styles.hello} maxFontSizeMultiplier={DISPLAY_MAX_SCALE}>
            {greeting(now)}
            {name ? `, ${name}` : ''}
          </Text>
        </View>

        {/* Jag är i säkerhet – ett färdigt sms till familjen. Alltid gratis (modul 32). */}
        <SafeButton onEdit={() => navigation.navigate('Safe Message')} />

        <ReadinessCheck onOpen={(t) => (navigation.navigate as (name: Route, params?: object) => void)(t.route, t.params)} />

        {/* Panikknapp – öppnar andningsövningen, som startar direkt. Alltid gratis. */}
        <Pressable
          onPress={() => navigation.navigate('Self-Help Exercises', { exercise: 'breathing', autostart: true })}
          style={({ pressed }) => [styles.panic, pressed && styles.moodPressed]}
          accessibilityRole="button"
          accessibilityLabel="Panikknapp – andas med mig"
        >
          <Text style={styles.panicEmoji}>🌬️</Text>
          <View style={styles.flex}>
            <Text style={styles.panicTitle}>Andas med mig</Text>
            <Text style={styles.panicText}>Ångest eller panik? Tryck här och följ cirkeln.</Text>
          </View>
        </Pressable>

        {/* Humörincheckning – sparas, så den kräver konto */}
        {!user ? (
          <LoginPrompt reason="checka in och följa ditt mående" />
        ) : (
        <>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Hur mår du just nu?</Text>
          <Text style={styles.cardText}>Ett tryck räcker – det finns inga fel svar.</Text>
          <View style={styles.moods}>
            {MOODS.map((m) => {
              const selected = savedValue === m.value;
              return (
                <Pressable
                  key={m.value}
                  onPress={() => saveMood(m.value)}
                  disabled={saving !== null}
                  style={({ pressed }) => [styles.mood, selected && styles.moodSelected, pressed && styles.moodPressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`Jag mår: ${m.label}`}
                >
                  {saving === m.value ? (
                    <ActivityIndicator color={colors.primary} style={styles.moodSpinner} />
                  ) : (
                    <Text style={styles.moodEmoji}>{m.emoji}</Text>
                  )}
                  <Text style={[styles.moodLabel, selected && styles.moodLabelSelected]}>{m.label}</Text>
                </Pressable>
              );
            })}
          </View>
          {savedMood && !moodError && (
            <Text style={[styles.notice, styles.noticeOk]}>
              Tack för att du checkade in {savedMood.emoji} {savedMood.value <= 2 ? 'Var snäll mot dig själv idag.' : ''}
            </Text>
          )}
          {moodError && <Text style={[styles.notice, styles.noticeError]}>{moodError}</Text>}
        </View>

        {/* Senaste incheckningar */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dina senaste incheckningar</Text>
          {recentError ? (
            <Text style={styles.cardText}>Kunde inte hämta historiken just nu.</Text>
          ) : recent === null ? (
            <ActivityIndicator color={colors.primary} style={styles.loading} />
          ) : recent.length === 0 ? (
            <Text style={styles.cardText}>Inga incheckningar än. Börja med att välja hur du mår ovan.</Text>
          ) : (
            <View style={styles.history}>
              {recent.map((r) => {
                const m = moodFor(r.value);
                const em = emotionFor(r.emotion);
                return (
                  <View key={r.id} style={styles.historyItem}>
                    <Text style={styles.historyEmoji}>{m?.emoji ?? em?.emoji ?? '•'}</Text>
                    <Text style={styles.historyTime}>{timeAgo(r.createdAt)}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
        </>
        )}

        {/* Psykisk ohälsa – tydlig ingång överst */}
        <Text style={styles.groupSoft} accessibilityRole="header">
          Psykisk ohälsa
        </Text>
        <Pressable
          onPress={() => navigation.navigate('Mental Health')}
          style={({ pressed }) => [styles.card, styles.mhCard, pressed && styles.moodPressed]}
          accessibilityRole="button"
          accessibilityLabel="Psykisk ohälsa – förstå och få hjälp"
        >
          <View style={styles.tool}>
            <View style={[styles.toolIcon, styles.toolIconOnSoft]}>
              <Text style={styles.toolEmoji}>🧠</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.mhTitle}>Förstå och få hjälp</Text>
              <Text style={styles.cardText}>Ångest, depression, stress, sömn, ätstörningar, trauma och mer</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </Pressable>
        <View style={styles.mhChips}>
          {MH_SHORTCUTS.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => navigation.navigate('Mental Health', { topic: c.id })}
              style={({ pressed }) => [styles.mhChip, pressed && styles.moodPressed]}
              accessibilityRole="button"
              accessibilityLabel={c.label}
            >
              <Text style={styles.mhChipText}>{`${c.emoji} ${c.label}`}</Text>
            </Pressable>
          ))}
        </View>

        {/* Verktyg, grupperade */}
        {TOOL_GROUPS.map((group) => (
          <View key={group.title} style={styles.group}>
            <Text style={group.tone === 'sharp' ? styles.sectionTitle : styles.groupSoft} accessibilityRole="header">
              {group.title}
            </Text>
            <Text style={styles.groupSub} numberOfLines={1}>
              {group.subtitle}
            </Text>
            {group.tools.filter((t) => !(dvHidden && t.route === 'Domestic Violence')).map((t) => (
              <Pressable
                key={t.title}
                onPress={() => (navigation.navigate as (name: Route) => void)(t.route)}
                style={({ pressed }) => [
                  styles.card,
                  styles.tool,
                  group.edge && { borderTopWidth: 4, borderTopColor: colors[group.edge] },
                  pressed && styles.moodPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={hasAccess(t.route) ? t.title : `${t.title} – kräver ${TIER_LABEL[requiredTier(t.route)]}`}
              >
                <View style={styles.toolIcon}>
                  <Text style={styles.toolEmoji}>{t.emoji}</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={styles.toolTitle}>{t.title}</Text>
                  <Text style={styles.cardText}>{t.text}</Text>
                  {!hasAccess(t.route) && <TierBadge tier={requiredTier(t.route)} />}
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            ))}
          </View>
        ))}

        {/* Stöd */}
        <View style={[styles.card, styles.supportCard]}>
          <Text style={styles.cardTitle}>Behöver du prata med någon nu?</Text>
          <Text style={styles.cardText}>Du är inte ensam. Det finns hjälp att få, dygnet runt.</Text>
          <HelplineList lines={HELPLINES.filter((h) => h.home)} />
          <Pressable
            onPress={() => navigation.navigate('Vulnerability', { tab: 'plan' })}
            style={({ pressed }) => [styles.supportLink, pressed && styles.moodPressed]}
            accessibilityRole="button"
          >
            <Text style={[styles.supportLinkText, styles.flex]}>🛟 Min säkerhetsplan</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Self-Harm')}
            style={({ pressed }) => [styles.supportLink, pressed && styles.moodPressed]}
            accessibilityRole="button"
          >
            <Text style={[styles.supportLinkText, styles.flex]}>Tankar på att skada dig själv? Stöd och råd</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </View>

        {/* Önskemål från användarna – öppnar användarens egen mejlapp. */}
        <FeedbackButton />
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  strip: { backgroundColor: colors.accent, paddingVertical: 5, alignItems: 'center' },
  stripText: { color: colors.onAccent, fontFamily: fonts.label, fontSize: 11, letterSpacing: 2 },
  group: { marginTop: spacing.sm },
  groupSoft: { fontFamily: fonts.headingSoft, fontSize: 22, color: colors.text, marginTop: spacing.md },
  groupSub: { fontSize: 13, color: colors.muted, marginBottom: spacing.sm, marginTop: 2 },
  flex: { flex: 1 },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  topBar: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  header: { marginBottom: spacing.lg },
  date: { color: colors.muted, fontSize: font.small, textTransform: 'capitalize', fontWeight: '600', letterSpacing: 0.3 },
  hello: { color: colors.text, fontSize: 40, fontFamily: fonts.display, lineHeight: displayLineHeight(40), marginTop: 2 },
  signOut: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  sosPill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.danger,
    marginRight: spacing.sm,
    ...cardShadow(colors),
  },
  sosPillText: { color: colors.onDanger, fontWeight: '800', fontSize: 13, letterSpacing: 1 },
  signOutText: { color: colors.muted, fontWeight: '600', fontSize: 13 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm + 4,
    ...cardShadow(colors),
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
  moods: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  mood: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    marginHorizontal: 3,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  moodSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  moodPressed: { opacity: 0.6 },
  moodEmoji: { fontSize: 32 },
  moodSpinner: { height: 38 },
  moodLabel: { fontSize: 12, color: colors.muted, marginTop: 4 },
  moodLabelSelected: { color: colors.primary, fontWeight: '700' },
  notice: { fontSize: 14, borderRadius: radius.sm, padding: 12, marginTop: spacing.md, lineHeight: 20 },
  noticeOk: { color: colors.success, backgroundColor: colors.successSoft },
  noticeError: { color: colors.dangerText, backgroundColor: colors.dangerSoft },
  loading: { marginTop: spacing.md },
  history: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.md, gap: 8 },
  historyItem: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 10,
    minWidth: 76,
  },
  historyEmoji: { fontSize: 22 },
  historyTime: { fontSize: 11, color: colors.muted, marginTop: 2 },
  sectionTitle: {
    fontSize: font.small,
    fontFamily: fonts.label,
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginTop: spacing.md,
    paddingLeft: 10,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  tool: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  panic: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primary, borderRadius: radius.lg, paddingVertical: spacing.md + 4, paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  panicEmoji: { fontSize: 34, marginRight: spacing.md },
  panicTitle: { fontSize: 20, fontWeight: '800', color: colors.onPrimary },
  panicText: { fontSize: 14, color: colors.onPrimary, marginTop: 2 },
  toolIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  toolIconOnSoft: { backgroundColor: colors.surface },
  toolEmoji: { fontSize: 24 },
  toolTitle: { fontSize: font.body + 1, fontWeight: '700', color: colors.text },
  chevron: { fontSize: 28, color: colors.primary, marginLeft: spacing.sm, fontWeight: '300' },
  mhCard: { backgroundColor: colors.primarySoft, borderColor: colors.primary, borderWidth: 1.5, paddingVertical: spacing.md },
  mhTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  mhChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -4, marginBottom: spacing.md },
  mhChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  mhChipText: { fontSize: 14, fontWeight: '600', color: colors.text },
  supportCard: { marginTop: spacing.md, backgroundColor: colors.accentSoft, borderColor: colors.border },
  supportLink: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, paddingVertical: 6 },
  supportLinkText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
});
