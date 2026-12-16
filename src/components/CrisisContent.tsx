import React, { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import HelplineList from './HelplineList';
import { useAuth } from '../auth/AuthContext';
import { HELPLINES } from '../data/support';
import { dialable, loadLocal, type Contact } from '../data/safetyPlan';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';

const SOS_MESSAGE = 'Jag mår väldigt dåligt just nu och behöver hjälp. Kan du ringa mig eller komma hit?';

/** Öppnar sms-appen med ett färdigskrivet meddelande. */
export function smsUrl(phone: string, body: string, os: string = Platform.OS) {
  const sep = os === 'ios' ? '&' : '?';
  return `sms:${dialable(phone)}${sep}body=${encodeURIComponent(body)}`;
}

/** Söker på kartan; faller tillbaka på webben om kartappen inte går att öppna. */
export async function openMapSearch(q: string) {
  const query = encodeURIComponent(q);
  const native = Platform.OS === 'ios' ? `maps:?q=${query}` : `geo:0,0?q=${query}`;
  try {
    await Linking.openURL(native);
  } catch {
    await Linking.openURL(`https://www.google.com/maps/search/${query}`);
  }
}

const PLACES = [
  { emoji: '🏥', title: 'Akutmottagning', text: 'Vid akut fara, allvarliga skador eller förgiftning. Ring 112 om du inte kan ta dig dit själv.' },
  { emoji: '🧠', title: 'Psykiatrisk akutmottagning', text: 'För dig som mår akut psykiskt dåligt. Finns dygnet runt i de flesta regioner – ring 1177 för att få veta var närmaste finns.' },
  { emoji: '🩺', title: 'Vårdcentral', text: 'När du behöver stöd men det inte är akut. Du kan få samtalsstöd eller remiss vidare.' },
  { emoji: '🧡', title: 'Ungdomsmottagning', text: 'För dig som är 13–25 år. Kostnadsfritt, och du kan vara anonym. Läs mer på umo.se.' },
];

type Props = {
  onOpenPlan: () => void;
  onBreathing: () => void;
  onSelfHarm: () => void;
  /** Till Krishantering – för den som vill stötta någon annan. */
  onHelpOthers: () => void;
  /** Till Hjälp någon annan – om någon har självmordstankar. */
  onHelpSomeone?: () => void;
};

export default function CrisisContent({ onOpenPlan, onBreathing, onSelfHarm, onHelpOthers, onHelpSomeone }: Props) {
  const styles = useStyles(makeStyles);
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [open, setOpen] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);

  // Kontakter från säkerhetsplanen – läses från telefonen, även utan konto och utan internet.
  useEffect(() => {
    let alive = true;
    loadLocal(uid).then((plan) => {
      if (alive) setContacts(plan ? plan.contacts.filter((c) => dialable(c.phone)).slice(0, 3) : []);
    });
    return () => {
      alive = false;
    };
  }, [uid]);

  return (
    <>
      <View style={[styles.card, styles.urgent]}>
        <Text style={styles.urgentTitle}>Är du i fara just nu?</Text>
        <Text style={styles.urgentText}>
          Om du har tankar på att ta ditt liv, har skadat dig eller någon annan är i fara – få hjälp direkt.
        </Text>
        <Pressable
          onPress={() => setOpen((o) => !o)}
          style={({ pressed }) => [styles.sos, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="SOS – jag behöver hjälp nu"
          accessibilityState={{ expanded: open }}
        >
          <Text style={styles.sosBig}>SOS</Text>
          <Text style={styles.sosSmall}>Jag behöver hjälp nu</Text>
        </Pressable>

        {open && (
          <View style={styles.actions}>
            <Action
              label="Ring 112"
              sub="Ambulans, polis, räddningstjänst"
              strong
              onPress={() => Linking.openURL('tel:112')}
            />
            <Action label="Ring Självmordslinjen" sub="90101 · dygnet runt" onPress={() => Linking.openURL('tel:90101')} />
            {contacts.map((c) => (
              <Action
                key={`${c.name}-${c.phone}`}
                label={`Sms:a ${c.name}`}
                sub="Skickar ett färdigt meddelande om att du behöver hjälp"
                onPress={() => Linking.openURL(smsUrl(c.phone, SOS_MESSAGE))}
              />
            ))}
            {contacts.length === 0 && (
              <Pressable onPress={onOpenPlan} style={styles.addContacts} accessibilityRole="button">
                <Text style={styles.addContactsText}>
                  Lägg till personer i din säkerhetsplan, så kan du sms:a dem härifrån med ett tryck ›
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </View>

      <Text style={styles.sectionTitle}>Stödlinjer</Text>
      <View style={styles.card}>
        <Text style={styles.cardText}>Du kan vara anonym. De som svarar finns där för att lyssna.</Text>
        <HelplineList lines={HELPLINES.filter((h) => h.title !== '112')} />
      </View>

      <Text style={styles.sectionTitle}>Vart kan jag vända mig?</Text>
      <View style={styles.card}>
        {PLACES.map((p) => (
          <View key={p.title} style={styles.place}>
            <Text style={styles.placeEmoji}>{p.emoji}</Text>
            <View style={styles.flex}>
              <Text style={styles.placeTitle}>{p.title}</Text>
              <Text style={styles.cardText}>{p.text}</Text>
            </View>
          </View>
        ))}
        <View style={styles.row}>
          <Pressable
            onPress={() => openMapSearch('akutmottagning')}
            style={({ pressed }) => [styles.button, styles.flex, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Närmaste akutmottagning</Text>
          </Pressable>
          <View style={styles.gap} />
          <Pressable
            onPress={() => Linking.openURL('https://www.1177.se')}
            style={({ pressed }) => [styles.button, styles.buttonSoft, styles.flex, pressed && styles.pressed]}
            accessibilityRole="link"
          >
            <Text style={styles.buttonSoftText}>Hitta vård på 1177</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Det här kan hjälpa nu</Text>
      {([
        ['🛟', 'Min säkerhetsplan', 'Dina egna steg för när det är som svårast', onOpenPlan],
        ['🌬️', 'Fyrkantsandning', 'Lugna kroppen på två minuter', onBreathing],
        ['💛', 'Stöd vid självskada', 'När impulsen kommer', onSelfHarm],
      ] as const).map(([emoji, title, text, onPress]) => (
        <Pressable key={title} onPress={onPress} style={({ pressed }) => [styles.card, styles.link, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.placeEmoji}>{emoji}</Text>
          <View style={styles.flex}>
            <Text style={styles.placeTitle}>{title}</Text>
            <Text style={styles.cardText}>{text}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      ))}

      <Text style={styles.sectionTitle}>Vill du stötta någon annan?</Text>
      {onHelpSomeone && (
        <Pressable
          onPress={onHelpSomeone}
          style={({ pressed }) => [styles.card, styles.link, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Hjälp någon annan – om någon har tankar på att ta sitt liv"
        >
          <Text style={styles.placeEmoji}>🤝</Text>
          <View style={styles.flex}>
            <Text style={styles.placeTitle}>Orolig för någon?</Text>
            <Text style={styles.cardText}>Så stöttar du någon som har tankar på att ta sitt liv</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      )}
      <Pressable
        onPress={onHelpOthers}
        style={({ pressed }) => [styles.card, styles.link, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Krishantering – stötta någon efter en traumatisk händelse"
      >
        <Text style={styles.placeEmoji}>🫂</Text>
        <View style={styles.flex}>
          <Text style={styles.placeTitle}>Krishantering</Text>
          <Text style={styles.cardText}>Steg för steg som medmänniska, kollega eller chef – direkt och i tiden efteråt</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
    </>
  );
}

function Action({ label, sub, onPress, strong }: { label: string; sub: string; onPress: () => void; strong?: boolean }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.action, strong && styles.actionStrong, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={[styles.actionLabel, strong && styles.actionLabelStrong]}>{label}</Text>
      <Text style={[styles.actionSub, strong && styles.actionSubStrong]}>{sub}</Text>
    </Pressable>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 21 },
  sectionTitle: { fontSize: 17, color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.headingSoft },
  urgent: { backgroundColor: colors.dangerSoft, borderColor: colors.dangerLine },
  urgentTitle: { fontSize: 20, fontWeight: '800', color: colors.dangerText },
  urgentText: { fontSize: 15, color: colors.text, marginTop: 6, lineHeight: 22 },
  sos: {
    alignSelf: 'center', width: 150, height: 150, borderRadius: 75, backgroundColor: colors.danger,
    alignItems: 'center', justifyContent: 'center', marginTop: spacing.lg,
    borderWidth: 6, borderColor: colors.dangerLine,
  },
  sosBig: { color: colors.onDanger, fontSize: 38, fontWeight: '900', letterSpacing: 2 },
  sosSmall: { color: colors.onDanger, fontSize: 13, fontWeight: '600', marginTop: 2 },
  actions: { marginTop: spacing.lg },
  action: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 14, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.dangerLine },
  actionStrong: { backgroundColor: colors.danger, borderColor: colors.danger },
  actionLabel: { fontSize: 17, fontWeight: '800', color: colors.text },
  actionLabelStrong: { color: colors.onDanger },
  actionSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  actionSubStrong: { color: colors.onDanger },
  addContacts: { paddingVertical: spacing.sm },
  addContactsText: { color: colors.dangerText, fontWeight: '600', fontSize: 14, lineHeight: 20 },
  place: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.md },
  placeEmoji: { fontSize: 24, width: 40 },
  placeTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row', marginTop: spacing.sm },
  gap: { width: spacing.sm },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 13, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.onPrimary, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  buttonSoft: { backgroundColor: colors.primarySoft },
  buttonSoftText: { color: colors.primary, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  link: { flexDirection: 'row', alignItems: 'center' },
  chevron: { fontSize: 24, color: colors.primary, marginLeft: spacing.sm },
  pressed: { opacity: 0.7 },
});
