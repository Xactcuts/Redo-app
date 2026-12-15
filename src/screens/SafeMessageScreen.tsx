import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { LockedLinkHint } from '../components/RequireTier';
import { useAuth } from '../auth/AuthContext';
import { sendSafe } from '../components/SafeButton';
import { loadPlan, type FamilyContact } from '../data/familyPlan';
import { EMPTY_SAFE, loadSafe, MAX_RECIPIENTS, safeText, saveSafe, sendable, type SafeSettings } from '../data/safeMessage';
import { dialable } from '../data/safetyPlan';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Safe Message'>;

/** Jag är i säkerhet – välj mottagare och om positionen ska med. Allt sparas bara på telefonen. */
export default function SafeMessageScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [s, setS] = useState<SafeSettings>(EMPTY_SAFE);
  const [family, setFamily] = useState<FamilyContact[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([loadSafe(uid), loadPlan(uid)]).then(([safe, plan]) => {
      if (!alive) return;
      setS(safe);
      setFamily(plan.contacts.filter((c) => dialable(c.phone)));
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [uid]);

  // Sparas direkt vid varje ändring – inget att glömma.
  const update = (next: SafeSettings) => {
    setS(next);
    saveSafe(uid, next).catch(() => {});
  };
  const setRecipient = (i: number, k: 'name' | 'phone', v: string) =>
    update({ ...s, recipients: s.recipients.map((c, j) => (j === i ? { ...c, [k]: v } : c)) });

  const added = new Set(s.recipients.map((c) => dialable(c.phone)));
  const suggestions = family.filter((c) => !added.has(dialable(c.phone)));
  const full = s.recipients.length >= MAX_RECIPIENTS;
  const count = sendable(s).length;

  if (!loaded) return <View style={styles.screen} />;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.cardTitle}>✅ Jag är i säkerhet</Text>
          <Text style={styles.hint}>
            Efter en olycka, en storm eller ett larm vill dina närmaste veta att du är okej. Välj upp till {MAX_RECIPIENTS} personer. Knappen på
            startsidan öppnar sedan ett färdigt sms till dem – du trycker själv på skicka.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Vem ska få beskedet?</Text>
          {s.recipients.map((c, i) => (
            <View key={i} style={styles.group}>
              <TextInput
                style={styles.input}
                value={c.name}
                onChangeText={(v) => setRecipient(i, 'name', v)}
                placeholder="Namn"
                placeholderTextColor={colors.muted}
                accessibilityLabel={`Mottagare ${i + 1}, namn`}
              />
              <TextInput
                style={styles.input}
                value={c.phone}
                onChangeText={(v) => setRecipient(i, 'phone', v)}
                placeholder="Telefonnummer"
                placeholderTextColor={colors.muted}
                keyboardType="phone-pad"
                accessibilityLabel={`Mottagare ${i + 1}, telefon`}
              />
              <Pressable onPress={() => update({ ...s, recipients: s.recipients.filter((_, j) => j !== i) })} style={styles.remove} accessibilityRole="button" accessibilityLabel={`Ta bort mottagare ${i + 1}`}>
                <Text style={styles.removeText}>Ta bort</Text>
              </Pressable>
            </View>
          ))}
          {!full && (
            <Pressable
              onPress={() => update({ ...s, recipients: [...s.recipients, { name: '', phone: '' }] })}
              style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryText}>+ Lägg till person</Text>
            </Pressable>
          )}

          {!full && suggestions.length > 0 && (
            <>
              <Text style={styles.sub}>Från familjens krisplan</Text>
              <View style={styles.chips}>
                {suggestions.map((c) => (
                  <Pressable
                    key={`${c.name}-${c.phone}`}
                    onPress={() => update({ ...s, recipients: [...s.recipients, { name: c.name, phone: c.phone }] })}
                    style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={`Lägg till ${c.name || c.phone}`}
                  >
                    <Text style={styles.chipText}>{`+ ${c.name || c.phone}`}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
        </View>

        <View style={[styles.card, styles.row]}>
          <View style={styles.flex}>
            <Text style={styles.label}>Ta med min position</Text>
            <Text style={styles.hint}>En kartlänk läggs till i sms:et. Positionen skickas bara i ditt sms – aldrig till REDO.</Text>
          </View>
          <Switch
            value={s.includePosition}
            onValueChange={(v) => update({ ...s, includePosition: v })}
            accessibilityLabel="Ta med min position"
            trackColor={{ true: colors.successBg, false: colors.border }}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sub}>Så här blir meddelandet</Text>
          <Text style={styles.preview}>{safeText(s.includePosition ? { latitude: 0, longitude: 0, link: '[kartlänk]' } : undefined)}</Text>
        </View>

        <Pressable
          onPress={() => sendSafe(s)}
          disabled={count === 0}
          style={({ pressed }) => [styles.send, count === 0 && styles.disabled, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityState={{ disabled: count === 0 }}
        >
          <Text style={styles.sendText}>{count ? `Skicka till ${count} ${count === 1 ? 'person' : 'personer'}` : 'Lägg till minst en person'}</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('Family Plan')} style={({ pressed }) => [styles.link, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.linkText}>Gör familjens krisplan ›</Text>
          <LockedLinkHint route="Family Plan" />
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    disabled: { opacity: 0.5 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    cardTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
    label: { fontSize: 16, fontWeight: '700', color: colors.text },
    hint: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 20 },
    sub: { fontSize: 14, fontWeight: '700', color: colors.muted, marginTop: spacing.md },
    group: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.text, backgroundColor: colors.background, marginBottom: 8 },
    remove: { alignSelf: 'flex-end', paddingVertical: 4 },
    removeText: { color: colors.muted, fontWeight: '600' },
    secondary: { marginTop: spacing.md, borderWidth: 1, borderColor: colors.primary, borderRadius: radius.md, paddingVertical: 10, alignItems: 'center' },
    secondaryText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.sm },
    chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceAlt },
    chipText: { color: colors.text, fontWeight: '600' },
    preview: { fontSize: 15, color: colors.text, marginTop: 6, lineHeight: 22, fontStyle: 'italic' },
    send: { backgroundColor: colors.successBg, borderRadius: radius.lg, paddingVertical: 16, alignItems: 'center' },
    sendText: { color: colors.onSuccess, fontWeight: '800', fontSize: 17 },
    link: { alignSelf: 'center', paddingVertical: spacing.md },
    linkText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  });
