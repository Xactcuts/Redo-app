import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import type { StackScreenProps } from '@react-navigation/stack';
import { LockedLinkHint } from '../components/RequireTier';
import {
  CHANNELS,
  DOC_TIPS,
  MAX_IMAGES,
  RIGHTS,
  SUPPORT,
  loadNotes,
  notesToText,
  saveNotes,
  today,
  type DocEntry,
  type InfoSection,
} from '../data/whistleblowing';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, signal, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Whistleblower'>;
type Tab = 'rights' | 'report' | 'document';

export default function WhistleblowerScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>('rights');

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.tabs} accessibilityRole="tablist">
          {([['rights', 'Dina rättigheter'], ['report', 'Vart rapportera?'], ['document', 'Dokumentera']] as const).map(([key, label]) => (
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

        {tab === 'rights' && (
          <>
            <Text style={styles.intro}>
              Har du upptäckt missförhållanden på jobbet? Du har rätt att säga ifrån – och lagen skyddar dig mot
              repressalier.
            </Text>
            <Sections items={RIGHTS} />
          </>
        )}

        {tab === 'report' && (
          <>
            <Sections items={CHANNELS} />
            <Pressable
              onPress={() => Linking.openURL('https://www.av.se')}
              style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
              accessibilityRole="link"
              accessibilityLabel="Öppna Arbetsmiljöverket"
            >
              <Text style={styles.emoji}>🔗</Text>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>Arbetsmiljöverket</Text>
                <Text style={styles.cardText}>Information om visselblåsarlagen och myndigheternas kanaler</Text>
              </View>
              <Text style={styles.chevron}>↗</Text>
            </Pressable>
          </>
        )}

        {tab === 'document' && <Documentation />}

        <Text style={styles.sectionTitle}>Stöd för dig</Text>
        <View style={styles.card}>
          {SUPPORT.map((s) => (
            <View key={s.text} style={styles.support}>
              <Text style={styles.emoji}>{s.emoji}</Text>
              <Text style={styles.supportText}>{s.text}</Text>
            </View>
          ))}
          <Pressable onPress={() => navigation.navigate('Stress Management')} style={styles.linkRow} accessibilityRole="button">
            <Text style={styles.linkText}>Hantera stress ›</Text>
            <LockedLinkHint route="Stress Management" />
          </Pressable>
        </View>
        <Text style={styles.footer}>Allmän information – inte juridisk rådgivning.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Sections({ items }: { items: InfoSection[] }) {
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState<number | null>(0);
  return (
    <>
      {items.map((s, i) => {
        const isOpen = open === i;
        return (
          <View key={s.title} style={styles.card}>
            <Pressable onPress={() => setOpen(isOpen ? null : i)} style={styles.row} accessibilityRole="button" accessibilityState={{ expanded: isOpen }}>
              <Text style={styles.emoji}>{s.emoji}</Text>
              <Text style={[styles.cardTitle, styles.flex]}>{s.title}</Text>
              <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
            </Pressable>
            {isOpen && s.body.map((p) => <Text key={p} style={styles.paragraph}>{p}</Text>)}
          </View>
        );
      })}
    </>
  );
}

// ---- Egen dokumentation ----------------------------------------------------------
function Documentation() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [notes, setNotes] = useState<DocEntry[] | null>(null);
  const [date, setDate] = useState(today());
  const [place, setPlace] = useState('');
  const [what, setWhat] = useState('');
  const [people, setPeople] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    loadNotes().then(setNotes);
  }, []);

  async function pickImage() {
    const res = await launchImageLibrary({
      mediaType: 'photo',
      includeBase64: true,
      maxWidth: 1280,
      maxHeight: 1280,
      quality: 0.6, // bilden kodas om – det tar också bort det mesta av bildens metadata
      selectionLimit: MAX_IMAGES - images.length,
    });
    if (res.didCancel) return;
    if (res.errorCode) {
      setMsg(res.errorCode === 'permission' ? 'Appen behöver tillgång till dina bilder. Du kan ändra det i telefonens inställningar.' : 'Det gick inte att hämta bilden.');
      return;
    }
    const picked = (res.assets ?? [])
      .filter((a) => a.base64)
      .map((a) => `data:${a.type ?? 'image/jpeg'};base64,${a.base64}`);
    setImages((imgs) => [...imgs, ...picked].slice(0, MAX_IMAGES));
  }

  async function save() {
    if (!what.trim()) {
      setMsg('Skriv vad som hände innan du sparar.');
      return;
    }
    const entry: DocEntry = {
      id: String(Date.now()),
      date: date.trim() || today(),
      place: place.trim(),
      what: what.trim(),
      people: people.trim(),
      images,
      createdAt: Date.now(),
    };
    const next = [entry, ...(notes ?? [])];
    try {
      await saveNotes(next);
      setNotes(next);
      setPlace('');
      setWhat('');
      setPeople('');
      setImages([]);
      setDate(today());
      setMsg('Sparat på din telefon.');
    } catch {
      setMsg('Det gick inte att spara – kanske är bilderna för stora. Prova med färre bilder.');
    }
  }

  function remove(id: string) {
    Alert.alert('Ta bort anteckningen?', 'Det går inte att ångra.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Ta bort',
        style: 'destructive',
        onPress: async () => {
          const next = (notes ?? []).filter((n) => n.id !== id);
          await saveNotes(next);
          setNotes(next);
        },
      },
    ]);
  }

  return (
    <>
      <View style={[styles.card, styles.private]}>
        <Text style={styles.privateTitle}>🔒 Bara på din telefon</Text>
        <Text style={styles.cardText}>
          Det du skriver här skickas ingenstans – inte till oss och inte till din arbetsgivare. Tänk på att den som har
          tillgång till din telefon kan läsa det. Använd helst din privata telefon, inte en jobbtelefon.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ny anteckning</Text>
        <Text style={styles.label}>Datum</Text>
        <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="ÅÅÅÅ-MM-DD" placeholderTextColor={colors.muted} accessibilityLabel="Datum" />
        <Text style={styles.label}>Plats (valfritt)</Text>
        <TextInput style={styles.input} value={place} onChangeText={setPlace} placeholder="T.ex. lagret, möte i rum 3" placeholderTextColor={colors.muted} accessibilityLabel="Plats" />
        <Text style={styles.label}>Vad hände?</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={what}
          onChangeText={setWhat}
          placeholder="Beskriv sakligt: vad du såg eller hörde, när och hur."
          placeholderTextColor={colors.muted}
          multiline
          accessibilityLabel="Vad hände"
        />
        <Text style={styles.label}>Vilka var med? (valfritt)</Text>
        <TextInput style={styles.input} value={people} onChangeText={setPeople} placeholder="Namn eller roller" placeholderTextColor={colors.muted} accessibilityLabel="Vilka var med" />

        {images.length > 0 && (
          <View style={styles.images}>
            {images.map((uri, i) => (
              <Pressable key={uri.slice(-40) + i} onPress={() => setImages((im) => im.filter((_, k) => k !== i))} accessibilityRole="button" accessibilityLabel={`Ta bort bild ${i + 1}`}>
                <Image source={{ uri }} style={styles.thumb} />
                <Text style={styles.thumbRemove}>✕</Text>
              </Pressable>
            ))}
          </View>
        )}
        {images.length < MAX_IMAGES && (
          <Pressable onPress={pickImage} style={({ pressed }) => [styles.button, styles.buttonSoft, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={styles.buttonSoftText}>{`📎 Bifoga bild (${images.length}/${MAX_IMAGES})`}</Text>
          </Pressable>
        )}
        {msg && <Text style={styles.msg} accessibilityLiveRegion="polite">{msg}</Text>}
        <Pressable onPress={save} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonText}>Spara anteckning</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tips när du dokumenterar</Text>
        {DOC_TIPS.map((t) => (
          <Text key={t} style={styles.tip}>{`• ${t}`}</Text>
        ))}
      </View>

      {notes && notes.length > 0 && (
        <>
          <View style={styles.listHead}>
            <Text style={[styles.sectionTitle, styles.flex]}>{`Mina anteckningar (${notes.length})`}</Text>
            <Pressable
              onPress={() => Share.share({ title: 'Min dokumentation', message: notesToText(notes) })}
              accessibilityRole="button"
              accessibilityLabel="Dela som text"
            >
              <Text style={styles.linkText}>Dela som text</Text>
            </Pressable>
          </View>
          {notes.map((n) => {
            const isOpen = openId === n.id;
            return (
              <Pressable
                key={n.id}
                onPress={() => setOpenId(isOpen ? null : n.id)}
                onLongPress={() => remove(n.id)}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityHint="Tryck för att visa, håll inne för att ta bort"
              >
                <Text style={styles.noteDate}>{n.place ? `${n.date} · ${n.place}` : n.date}</Text>
                <Text style={styles.noteText} numberOfLines={isOpen ? undefined : 2}>{n.what}</Text>
                {isOpen && n.people ? <Text style={styles.cardText}>{`Med: ${n.people}`}</Text> : null}
                {isOpen && n.images.length > 0 && (
                  <View style={styles.images}>
                    {n.images.map((uri, i) => <Image key={uri.slice(-40) + i} source={{ uri }} style={styles.thumbLarge} />)}
                  </View>
                )}
              </Pressable>
            );
          })}
          <Text style={styles.hint}>Håll inne på en anteckning för att ta bort den. "Dela som text" skickar inte med bilderna.</Text>
        </>
      )}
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
  tabText: { color: colors.primary, fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
  tabTextOn: { color: colors.text },
  intro: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.info },
  row: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 22, width: 38 },
  cardTitle: { fontSize: 18, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  paragraph: { fontSize: 15, color: colors.text, lineHeight: 23, marginTop: spacing.md },
  pressed: { opacity: 0.7 },
  sectionTitle: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.label },
  support: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.sm },
  supportText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22 },
  linkRow: { paddingTop: spacing.sm },
  linkText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  private: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  privateTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginTop: spacing.md, marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8, fontSize: 15, color: colors.text, backgroundColor: colors.background,
  },
  multiline: { minHeight: 110, textAlignVertical: 'top' },
  images: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md },
  thumb: { width: 84, height: 84, borderRadius: radius.sm },
  thumbRemove: { position: 'absolute', top: 2, right: 6, color: signal.onSignal, fontWeight: '800', textShadowColor: '#000', textShadowRadius: 3 },
  thumbLarge: { width: '100%', height: 200, borderRadius: radius.sm },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.md },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  buttonSoft: { backgroundColor: colors.primarySoft },
  buttonSoftText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  msg: { fontSize: 14, color: colors.text, backgroundColor: colors.background, borderRadius: radius.sm, padding: 10, marginTop: spacing.md },
  tip: { fontSize: 14, color: colors.text, lineHeight: 21, marginTop: spacing.sm },
  listHead: { flexDirection: 'row', alignItems: 'center' },
  noteDate: { fontSize: 13, fontWeight: '700', color: colors.primary },
  noteText: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 4 },
  hint: { fontSize: 12, color: colors.muted, textAlign: 'center' },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md },
});
