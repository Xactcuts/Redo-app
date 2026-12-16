import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { isRouteShown } from '../auth/accounts';
import HelplineList from '../components/HelplineList';
import { COMMUNITY, LONELINESS_LINES } from '../data/support';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';
import RequireTier from '../components/RequireTier';

type Props = StackScreenProps<RootStackParamList, 'Loneliness'>;

// Små, konkreta steg – det är lättare att börja litet.
const SMALL_STEPS = [
  'Skicka ett kort meddelande till någon du inte hört av på ett tag',
  'Säg hej till en granne, kollega eller klasskompis',
  'Gå till ett bibliotek, ett café eller en park där det finns andra människor',
  'Leta upp en förening, kurs eller studiecirkel kring något du gillar',
  'Gå med i en onlinegrupp för en hobby eller ett intresse',
  'Planera en sak att göra tillsammans med någon i veckan',
];

const THOUGHTS = [
  {
    title: 'Att känna sig ensam är vanligt',
    text: 'Många känner sig ensamma ibland – även de som har människor omkring sig. Det är en signal om att du behöver kontakt, inte ett tecken på att något är fel på dig.',
  },
  {
    title: 'Var snäll mot dig själv',
    text: 'Ensamhet kan få tankarna att bli hårda: "ingen vill umgås med mig". Lägg märke till sådana tankar och fråga dig om du skulle säga samma sak till en vän.',
  },
  {
    title: 'Kvalitet före kvantitet',
    text: 'Du behöver inte många vänner. En eller ett par personer du kan vara dig själv med gör stor skillnad.',
  },
];

export default function LonelinessScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const [done, setDone] = useState<string[]>([]);
  const toggle = (s: string) => setDone((d) => (d.includes(s) ? d.filter((x) => x !== s) : [...d, s]));
  const moodShown = isRouteShown('Mood Tracking');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <View style={[styles.card, styles.hero]}>
        <Text style={styles.heroTitle}>Du är inte ensam om att känna dig ensam 🤝</Text>
        <Text style={styles.heroText}>
          Ensamhet går att förändra, ofta med små steg. Här finns någon att prata med direkt, och idéer för att hitta
          gemenskap.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Prata med någon – anonymt</Text>
      <View style={styles.card}>
        <Text style={styles.cardText}>
          Volontärer som finns där för att lyssna. Du behöver inte säga vem du är.
        </Text>
        <HelplineList lines={LONELINESS_LINES} tone="calm" />
      </View>

      <Text style={styles.sectionTitle}>Hitta gemenskap</Text>
      <View style={styles.card}>
        <Text style={styles.cardText}>
          Mötesplatser, grupper och sätt att engagera sig – att göra något tillsammans är ofta lättare än att bara
          prata.
        </Text>
        <HelplineList lines={COMMUNITY} tone="calm" />
      </View>

      {/* Stödlinjerna ovan är alltid gratis. Verktygen nedan kräver Premium. */}
      {/* Humördagboken kräver konto och döljs så länge konton saknas (src/auth/accounts.ts). */}
      <RequireTier route="Loneliness" feature={moodShown ? 'små steg, tankar som hjälper och humördagboken' : 'små steg och tankar som hjälper'}>
      <Text style={styles.sectionTitle}>Små steg idag</Text>
      <View style={styles.card}>
        <Text style={styles.cardText}>Välj ett eller två – det räcker. Bocka av när du har gjort dem.</Text>
        {SMALL_STEPS.map((s) => {
          const on = done.includes(s);
          return (
            <Pressable
              key={s}
              onPress={() => toggle(s)}
              style={styles.step}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
            >
              <View style={[styles.check, on && styles.checkOn]}>{on && <Text style={styles.checkMark}>✓</Text>}</View>
              <Text style={[styles.stepText, on && styles.stepDone]}>{s}</Text>
            </Pressable>
          );
        })}
        {done.length > 0 && (
          <Text style={styles.praise}>
            {done.length === 1 ? 'Ett steg gjort – bra!' : `${done.length} steg gjorda – det är värt att vara stolt över.`}
          </Text>
        )}
      </View>

      <Text style={styles.sectionTitle}>Tankar som kan hjälpa</Text>
      {THOUGHTS.map((t) => (
        <View key={t.title} style={styles.card}>
          <Text style={styles.cardTitle}>{t.title}</Text>
          <Text style={styles.cardText}>{t.text}</Text>
        </View>
      ))}

      {moodShown && (
      <Pressable
        onPress={() => navigation.navigate('Mood Tracking')}
        style={({ pressed }) => [styles.card, styles.link, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.linkEmoji}>📈</Text>
        <View style={styles.flex}>
          <Text style={styles.linkTitle}>Följ hur du mår</Text>
          <Text style={styles.cardText}>Använd taggen "Ensamhet" i humördagboken för att se mönster över tid.</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
      )}
      </RequireTier>

      <Text style={styles.footer}>
        Om ensamheten blir så tung att du tänker på att skada dig själv – ring 112 eller Självmordslinjen 90101.
      </Text>
    </ScrollView>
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
  hero: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  heroTitle: { fontSize: 22, fontWeight: '700', color: colors.text, lineHeight: 28 },
  heroText: { fontSize: 15, color: colors.text, opacity: 0.8, marginTop: 8, lineHeight: 22 },
  sectionTitle: { fontSize: 17, color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.headingSoft },
  cardTitle: { fontSize: 18, color: colors.text, fontFamily: fonts.headingSoft },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 21 },
  step: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  check: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: colors.primary, marginRight: spacing.md, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.primary },
  checkMark: { color: colors.onPrimary, fontWeight: '800', fontSize: 14 },
  stepText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 21 },
  stepDone: { color: colors.muted, textDecorationLine: 'line-through' },
  praise: { marginTop: spacing.md, color: colors.success, fontWeight: '700', textAlign: 'center' },
  link: { flexDirection: 'row', alignItems: 'center' },
  linkEmoji: { fontSize: 26, marginRight: spacing.md },
  linkTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  chevron: { fontSize: 24, color: colors.primary, marginLeft: spacing.sm },
  pressed: { opacity: 0.7 },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.lg, lineHeight: 18 },
});
