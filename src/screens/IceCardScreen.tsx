import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { useAuth } from '../auth/AuthContext';
import { callHelpline } from '../components/HelplineList';
import {
  BLOOD_TYPES,
  deleteCard,
  EMPTY_CARD,
  FIELDS,
  isEmpty,
  loadCard,
  MAX_CONTACTS,
  PHONE_TIPS,
  saveCard,
  type IceCard,
} from '../data/iceCard';
import { dialable } from '../data/safetyPlan';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'ICE Card'>;

/** Nödkort – alltid gratis (ALWAYS_FREE). Sparas bara på telefonen. */
export default function IceCardScreen(_props: Props) {
  const styles = useStyles(makeStyles);
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [card, setCard] = useState<IceCard | null>(null);
  const [draft, setDraft] = useState<IceCard | null>(null);
  const [full, setFull] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadCard(uid).then((c) => {
      if (!alive) return;
      setCard(c);
      if (isEmpty(c)) setDraft(c);
    });
    return () => {
      alive = false;
    };
  }, [uid]);

  if (!card) return <View style={styles.screen} />;

  const save = async () => {
    if (!draft) return;
    try {
      await saveCard(uid, draft);
      const saved = await loadCard(uid);
      setCard(saved);
      setDraft(null);
      setMsg('Nödkortet är sparat på telefonen.');
    } catch {
      setMsg('Det gick inte att spara. Försök igen.');
    }
  };

  const remove = () =>
    Alert.alert('Ta bort nödkortet?', 'Uppgifterna raderas från telefonen.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Ta bort',
        style: 'destructive',
        onPress: async () => {
          await deleteCard(uid);
          setCard(EMPTY_CARD);
          setDraft(EMPTY_CARD);
          setMsg(null);
        },
      },
    ]);

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, styles.hero]}>
          <Text style={styles.heroTitle}>🆔 Nödkort</Text>
          <Text style={styles.heroText}>
            Uppgifter som räddningspersonal och vården kan behöva om du inte kan svara själv. Kortet sparas bara på den här telefonen.
          </Text>
        </View>

        {draft ? (
          <Editor draft={draft} onChange={setDraft} onSave={save} onCancel={isEmpty(card) ? undefined : () => setDraft(null)} />
        ) : (
          <>
            <Pressable
              onPress={() => setFull(true)}
              style={({ pressed }) => [styles.showBtn, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.showBtnText}>Visa för räddningspersonal</Text>
              <Text style={styles.showBtnSub}>Stor text i helskärm</Text>
            </Pressable>
            <CardView card={card} />
            <View style={styles.row}>
              <Pressable onPress={() => setDraft(card)} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]} accessibilityRole="button">
                <Text style={styles.secondaryText}>Ändra</Text>
              </Pressable>
              <Pressable onPress={remove} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]} accessibilityRole="button">
                <Text style={styles.secondaryText}>Ta bort</Text>
              </Pressable>
            </View>
          </>
        )}
        {msg && <Text style={styles.notice}>{msg}</Text>}

        <Text style={styles.section}>Syns på låsskärmen</Text>
        <View style={styles.card}>
          {PHONE_TIPS.map((t) => (
            <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
          ))}
        </View>
      </ScrollView>

      <Modal visible={full} animationType="fade" onRequestClose={() => setFull(false)}>
        <FullView card={card} onClose={() => setFull(false)} />
      </Modal>
    </KeyboardAvoidingView>
  );
}

function Editor({
  draft,
  onChange,
  onSave,
  onCancel,
}: {
  draft: IceCard;
  onChange: (c: IceCard) => void;
  onSave: () => void;
  onCancel?: () => void;
}) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const set = <K extends keyof IceCard>(k: K, v: IceCard[K]) => onChange({ ...draft, [k]: v });
  const setContact = (i: number, k: 'name' | 'relation' | 'phone', v: string) =>
    set('contacts', draft.contacts.map((c, j) => (j === i ? { ...c, [k]: v } : c)));

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Fyll i det du vill</Text>
      <Text style={styles.cardText}>Inget är obligatoriskt. Skriv kort och tydligt.</Text>
      {FIELDS.map((f) => (
        <View key={f.key} style={styles.field}>
          <Text style={styles.label}>{f.label}</Text>
          <TextInput
            style={[styles.input, f.multiline && styles.inputMulti]}
            value={draft[f.key]}
            onChangeText={(v) => set(f.key, v)}
            placeholder={f.placeholder}
            placeholderTextColor={colors.muted}
            multiline={f.multiline}
            keyboardType={f.key === 'birthYear' ? 'number-pad' : 'default'}
            accessibilityLabel={f.label}
          />
        </View>
      ))}

      <Text style={styles.label}>Blodgrupp</Text>
      <View style={styles.chips}>
        {BLOOD_TYPES.map((b) => {
          const on = draft.bloodType === b;
          return (
            <Pressable
              key={b}
              onPress={() => set('bloodType', on ? '' : b)}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`Blodgrupp ${b}`}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{b}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.label, styles.spaced]}>{`Anhöriga att kontakta (högst ${MAX_CONTACTS})`}</Text>
      {draft.contacts.map((c, i) => (
        <View key={i} style={styles.contactEdit}>
          <TextInput style={styles.input} value={c.name} onChangeText={(v) => setContact(i, 'name', v)} placeholder="Namn" placeholderTextColor={colors.muted} accessibilityLabel={`Anhörig ${i + 1}, namn`} />
          <TextInput style={styles.input} value={c.relation} onChangeText={(v) => setContact(i, 'relation', v)} placeholder="Relation, t.ex. sambo eller mamma" placeholderTextColor={colors.muted} accessibilityLabel={`Anhörig ${i + 1}, relation`} />
          <TextInput style={styles.input} value={c.phone} onChangeText={(v) => setContact(i, 'phone', v)} placeholder="Telefonnummer" placeholderTextColor={colors.muted} keyboardType="phone-pad" accessibilityLabel={`Anhörig ${i + 1}, telefon`} />
          <Pressable onPress={() => set('contacts', draft.contacts.filter((_, j) => j !== i))} style={styles.removeLink} accessibilityRole="button">
            <Text style={styles.removeText}>Ta bort</Text>
          </Pressable>
        </View>
      ))}
      {draft.contacts.length < MAX_CONTACTS && (
        <Pressable
          onPress={() => set('contacts', [...draft.contacts, { name: '', relation: '', phone: '' }])}
          style={({ pressed }) => [styles.secondary, styles.alignStart, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryText}>+ Lägg till anhörig</Text>
        </Pressable>
      )}

      <Pressable onPress={onSave} style={({ pressed }) => [styles.primary, pressed && styles.pressed]} accessibilityRole="button">
        <Text style={styles.primaryText}>Spara nödkortet</Text>
      </Pressable>
      {onCancel && (
        <Pressable onPress={onCancel} style={styles.cancel} accessibilityRole="button">
          <Text style={styles.cancelText}>Avbryt</Text>
        </Pressable>
      )}
    </View>
  );
}

function CardView({ card }: { card: IceCard }) {
  const styles = useStyles(makeStyles);
  const rows = [
    ...FIELDS.map((f) => [f.label, card[f.key]] as const),
    ['Blodgrupp', card.bloodType] as const,
  ].filter(([, v]) => v.trim());
  return (
    <View style={styles.card}>
      {rows.map(([label, v]) => (
        <View key={label} style={styles.viewRow}>
          <Text style={styles.viewLabel}>{label}</Text>
          <Text style={styles.viewValue}>{v}</Text>
        </View>
      ))}
      {card.contacts.map((c) => (
        <Pressable
          key={`${c.name}${c.phone}`}
          onPress={() => c.phone && callHelpline({ title: c.name || c.phone, text: '', tel: dialable(c.phone) })}
          style={({ pressed }) => [styles.contactRow, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`Ring ${c.name || c.phone}`}
        >
          <View style={styles.flex}>
            <Text style={styles.viewValue}>{c.name}</Text>
            <Text style={styles.cardText}>{[c.relation, c.phone].filter(Boolean).join(' · ')}</Text>
          </View>
          {!!c.phone && <Text style={styles.callIcon}>📞</Text>}
        </Pressable>
      ))}
    </View>
  );
}

function FullView({ card, onClose }: { card: IceCard; onClose: () => void }) {
  const styles = useStyles(makeStyles);
  const rows = [
    ['Namn', card.name],
    ['Födelseår', card.birthYear],
    ['Blodgrupp', card.bloodType],
    ['Allergier', card.allergies],
    ['Läkemedel', card.medications],
    ['Sjukdomar', card.conditions],
    ['Övrigt', card.other],
  ].filter(([, v]) => v.trim());
  return (
    <ScrollView style={styles.fullScreen} contentContainerStyle={styles.fullScroll}>
      <Text style={styles.fullBadge}>NÖDKORT · ICE</Text>
      {rows.map(([label, v]) => (
        <View key={label} style={styles.fullRow}>
          <Text style={styles.fullLabel}>{label.toUpperCase()}</Text>
          <Text style={styles.fullValue}>{v}</Text>
        </View>
      ))}
      {card.contacts.length > 0 && <Text style={styles.fullLabel}>ANHÖRIGA</Text>}
      {card.contacts.map((c) => (
        <Text key={`${c.name}${c.phone}`} style={styles.fullValue}>{[c.name, c.relation && `(${c.relation})`, c.phone].filter(Boolean).join(' ')}</Text>
      ))}
      <Pressable onPress={onClose} style={({ pressed }) => [styles.fullClose, pressed && styles.pressed]} accessibilityRole="button">
        <Text style={styles.fullCloseText}>Stäng</Text>
      </Pressable>
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.dangerLine },
  hero: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  heroTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
  heroText: { fontSize: 15, color: colors.text, marginTop: 8, lineHeight: 22 },
  cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
  section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.label },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
  field: { marginTop: spacing.md },
  label: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: spacing.md, marginBottom: 6 },
  spaced: { marginTop: spacing.lg },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: colors.text, backgroundColor: colors.background, marginBottom: 6 },
  inputMulti: { minHeight: 64, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '600' },
  chipTextOn: { color: colors.onPrimary },
  contactEdit: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm, marginTop: spacing.sm },
  removeLink: { alignSelf: 'flex-end', padding: 4 },
  removeText: { color: colors.dangerText, fontWeight: '600' },
  primary: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.lg },
  primaryText: { color: colors.onPrimary, fontWeight: '700', fontSize: 16 },
  cancel: { alignSelf: 'center', padding: spacing.sm, marginTop: spacing.sm },
  cancelText: { color: colors.muted },
  secondary: { borderWidth: 1, borderColor: colors.primary, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 16, marginRight: spacing.sm },
  secondaryText: { color: colors.primary, fontWeight: '700' },
  alignStart: { alignSelf: 'flex-start', marginTop: spacing.sm },
  row: { flexDirection: 'row', marginBottom: spacing.md },
  notice: { fontSize: 14, color: colors.success, backgroundColor: colors.successSoft, borderRadius: radius.sm, padding: 12, marginBottom: spacing.md },
  showBtn: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', marginBottom: spacing.md },
  showBtnText: { color: colors.onPrimary, fontSize: 17, fontWeight: '800' },
  showBtnSub: { color: colors.onPrimary, fontSize: 13, marginTop: 2 },
  viewRow: { marginBottom: spacing.sm },
  viewLabel: { fontSize: 12, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 1 },
  viewValue: { fontSize: 16, color: colors.text, fontWeight: '600', marginTop: 2 },
  contactRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm, marginTop: spacing.sm },
  callIcon: { fontSize: 22, marginLeft: spacing.sm },
  // Helskärmsvyn: högsta kontrast i båda teman (vanlig text på bakgrund).
  fullScreen: { flex: 1, backgroundColor: colors.background },
  fullScroll: { padding: spacing.lg, paddingTop: spacing.xl * 1.5 },
  fullBadge: { fontSize: 16, fontWeight: '900', color: colors.onDanger, backgroundColor: colors.danger, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.sm, letterSpacing: 1.5, marginBottom: spacing.lg, overflow: 'hidden' },
  fullRow: { marginBottom: spacing.md },
  fullLabel: { fontSize: 15, fontWeight: '800', color: colors.muted, letterSpacing: 1.2, marginTop: spacing.sm },
  fullValue: { fontSize: 28, fontWeight: '800', color: colors.text, lineHeight: 36 },
  fullClose: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 16, alignItems: 'center', marginTop: spacing.xl },
  fullCloseText: { color: colors.onPrimary, fontSize: 18, fontWeight: '800' },
});
