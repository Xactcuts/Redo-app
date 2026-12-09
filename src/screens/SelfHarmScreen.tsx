import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import HelplineList from '../components/HelplineList';
import { HELPLINES } from '../data/support';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Self-Harm'>;
type Tab = 'urge' | 'read';

// Säkrare saker att göra medan impulsen går över.
const ALTERNATIVES = [
  { emoji: '🧊', text: 'Håll en isbit i handen, eller skölj ansiktet med kallt vatten.' },
  { emoji: '🏃', text: 'Rör på dig intensivt en stund – spring, gör hopp eller dansa till hög musik.' },
  { emoji: '✊', text: 'Krama en kudde, knyt händerna hårt runt en stressboll eller riv sönder papper.' },
  { emoji: '✍️', text: 'Skriv ner exakt vad du känner just nu – det behöver inte vara fint.' },
  { emoji: '📞', text: 'Skicka ett sms eller ring någon, även om du inte vill berätta allt.' },
  { emoji: '🎧', text: 'Byt miljö: gå ut, gå till ett annat rum, sätt på en podd eller musik.' },
];

const ARTICLES = [
  {
    title: 'Varför skadar man sig själv?',
    body: [
      'Många som skadar sig själva gör det för att stå ut med känslor som känns för starka – ångest, tomhet, skam, ilska eller sorg. Det kan ge en kort lättnad, men brukar göra att det känns tyngre efteråt.',
      'Det är inte ett sätt att söka uppmärksamhet, och det betyder inte att du är svag eller trasig. Det är ett tecken på att du bär på något som är svårt – och du förtjänar stöd för det.',
      'Det går att hitta andra sätt att hantera känslorna. Många som har skadat sig själva har slutat, ofta med hjälp av samtalsstöd.',
    ],
  },
  {
    title: 'Att berätta för någon',
    body: [
      'Välj någon du känner dig trygg med – en vän, en förälder, en lärare, skolkurator eller någon i vården. Du bestämmer själv hur mycket du vill säga.',
      'Det kan vara lättare att skriva än att säga det. Du kan börja med: "Jag mår inte bra och har gjort mig själv illa. Kan du hjälpa mig att få stöd?"',
      'Du kan också kontakta din vårdcentral eller ringa 1177 för att få hjälp att hitta rätt vård. Om du är under 18 kan du prata anonymt med BRIS.',
    ],
  },
  {
    title: 'Om du har skadat dig',
    body: [
      'Om skadan är djup, blöder mycket eller om du har tagit något – ring 112 direkt.',
      'Är du osäker på hur allvarlig skadan är, ring 1177 så får du råd om vart du ska vända dig. Det är okej att söka vård; personalen finns där för att hjälpa dig.',
    ],
  },
  {
    title: 'Om någon du känner skadar sig själv',
    body: [
      'Försök att vara lugn och lyssna utan att döma. Det viktigaste du kan säga är att du bryr dig och vill att personen ska få stöd.',
      'Undvik ultimatum och skuld. Erbjud dig att följa med till vårdcentralen eller att sitta bredvid när personen ringer.',
      'Ta också hand om dig själv – du kan själv ringa 1177 eller Jourhavande medmänniska för att få råd.',
    ],
  },
];

const URGE_SECONDS = 15 * 60;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function SelfHarmScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>('urge');
  const [open, setOpen] = useState<number | null>(null);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <View style={[styles.card, styles.hero]}>
        <Text style={styles.heroTitle}>Du är inte ensam 💛</Text>
        <Text style={styles.heroText}>
          Det du känner är på riktigt, och det finns hjälp att få. Om du är i fara just nu eller har skadat dig allvarligt –
          ring 112.
        </Text>
        <HelplineList lines={HELPLINES} />
      </View>

      <View style={styles.tabs} accessibilityRole="tablist">
        {([['urge', 'När impulsen kommer'], ['read', 'Läs mer']] as const).map(([key, label]) => (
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

      {tab === 'urge' ? (
        <>
          <UrgeTimer />

          <Text style={styles.sectionTitle}>Gör något annat med händerna och kroppen</Text>
          <View style={styles.card}>
            {ALTERNATIVES.map((a) => (
              <View key={a.text} style={styles.alt}>
                <Text style={styles.altEmoji}>{a.emoji}</Text>
                <Text style={styles.altText}>{a.text}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Lugna kroppen</Text>
          {([
            ['🌬️', 'Fyrkantsandning', 'breathing'],
            ['🌳', 'Jordning 5-4-3-2-1', 'grounding'],
          ] as const).map(([emoji, title, exercise]) => (
            <Pressable
              key={exercise}
              onPress={() => navigation.navigate('Self-Help Exercises', { exercise })}
              style={({ pressed }) => [styles.card, styles.link, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.altEmoji}>{emoji}</Text>
              <Text style={[styles.linkText, styles.flex]}>{title}</Text>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
        </>
      ) : (
        ARTICLES.map((a, i) => {
          const isOpen = open === i;
          return (
            <View key={a.title} style={styles.card}>
              <Pressable
                onPress={() => setOpen(isOpen ? null : i)}
                style={styles.articleHead}
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
              >
                <Text style={[styles.articleTitle, styles.flex]}>{a.title}</Text>
                <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
              </Pressable>
              {isOpen && a.body.map((p) => <Text key={p} style={styles.paragraph}>{p}</Text>)}
            </View>
          );
        })
      )}

      <Text style={styles.footer}>
        Appen ersätter inte vård. Prata med din vårdcentral eller ring 1177 om du vill ha stöd att må bättre på längre sikt.
      </Text>
    </ScrollView>
  );
}

// Impulser kommer och går som vågor – att vänta en stund gör ofta att de minskar.
function UrgeTimer() {
  const styles = useStyles(makeStyles);
  const [left, setLeft] = useState<number | null>(null);
  const running = left !== null && left > 0;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((s) => (s === null ? null : Math.max(0, s - 1))), 1000);
    return () => clearInterval(t);
  }, [running]);

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Vänta ut vågen</Text>
      <Text style={styles.cardText}>
        Impulser brukar komma som vågor – de stiger, når en topp och sjunker igen. Ge dig själv 15 minuter och gör något
        från listan nedanför medan tiden går.
      </Text>
      {left === null ? (
        <Pressable
          onPress={() => setLeft(URGE_SECONDS)}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>Starta 15 minuter</Text>
        </Pressable>
      ) : left > 0 ? (
        <>
          <Text style={styles.timer} accessibilityLiveRegion="polite">{mmss(left)}</Text>
          <Text style={styles.timerHint}>Du klarar det här. Andas lugnt och välj något att göra.</Text>
          <Pressable
            onPress={() => setLeft(null)}
            style={({ pressed }) => [styles.button, styles.buttonSoft, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.buttonSoftText}>Avbryt</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={styles.done}>Du väntade ut 15 minuter. Det är starkt gjort. 💛</Text>
          <Text style={styles.timerHint}>
            Känns impulsen fortfarande stark? Starta en ny stund, eller ring någon av numren ovan.
          </Text>
          <Pressable
            onPress={() => setLeft(URGE_SECONDS)}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>15 minuter till</Text>
          </Pressable>
        </>
      )}
    </View>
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
  hero: { backgroundColor: colors.accentSoft, borderColor: colors.border },
  heroTitle: { fontSize: 22, fontWeight: '700', color: colors.text },
  heroText: { fontSize: 15, color: colors.muted, marginTop: 6, lineHeight: 22 },
  cardTitle: { fontSize: 20, color: colors.text, fontFamily: fonts.headingSoft },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 21 },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, fontWeight: '600', fontSize: 14 },
  tabTextOn: { color: colors.text, fontWeight: '700' },
  sectionTitle: { fontSize: 17, color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.headingSoft },
  alt: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8 },
  altEmoji: { fontSize: 22, width: 36 },
  altText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 21 },
  link: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  linkText: { fontSize: 16, fontWeight: '700', color: colors.text },
  chevron: { fontSize: 24, color: colors.primary, marginLeft: spacing.sm },
  pressed: { opacity: 0.7 },
  articleHead: { flexDirection: 'row', alignItems: 'center' },
  articleTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  paragraph: { fontSize: 15, color: colors.text, lineHeight: 23, marginTop: spacing.md },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 15, alignItems: 'center', marginTop: spacing.lg },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  buttonSoft: { backgroundColor: colors.primarySoft },
  buttonSoftText: { color: colors.primary, fontSize: 16, fontWeight: '700' },
  timer: { fontSize: 56, fontWeight: '300', color: colors.primary, textAlign: 'center', marginTop: spacing.lg, fontVariant: ['tabular-nums'] },
  timerHint: { fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 20 },
  done: { fontSize: 17, fontWeight: '700', color: colors.success, textAlign: 'center', marginTop: spacing.lg },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.lg, lineHeight: 18 },
});
