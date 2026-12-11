import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { useAuth } from '../auth/AuthContext';
import SafeButton, { quickPosition } from '../components/SafeButton';
import { loadPlan } from '../data/familyPlan';
import { callMeText, CIRCLE_INTRO, EMPTY_CIRCLE, loadCircle, MAX_CIRCLE, reachable, saveCircle, type CirclePerson, type CircleSettings } from '../data/safeCircle';
import { groupSmsUrl, loadSafe } from '../data/safeMessage';
import { dialable } from '../data/safetyPlan';
import type { RootStackParamList } from '../navigation/types';
import { mapLink } from '../utils/location';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Safe Circle'>;

/** Ringer efter en fråga, så att ingen ringer av misstag. */
function callPerson(p: CirclePerson) {
  Alert.alert(`Ringa ${p.name || p.phone}?`, 'Du kommer att lämna appen och ringa.', [
    { text: 'Avbryt', style: 'cancel' },
    { text: 'Ring', onPress: () => Linking.openURL(`tel:${dialable(p.phone)}`) },
  ]);
}

/** Min trygga krets (Fas 3 #19, Premium). Allt sparas bara på telefonen. */
export default function SafeCircleScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [s, setS] = useState<CircleSettings>(EMPTY_CIRCLE);
  const [suggested, setSuggested] = useState<CirclePerson[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([loadCircle(uid), loadPlan(uid), loadSafe(uid)]).then(([circle, plan, safe]) => {
      if (!alive) return;
      setS(circle);
      // Förslag från familjens krisplan och Jag är i säkerhet, utan dubbletter.
      const seen = new Set<string>();
      const list = [...plan.contacts, ...safe.recipients].filter((c) => {
        const n = dialable(c.phone);
        if (!n || seen.has(n)) return false;
        seen.add(n);
        return true;
      });
      setSuggested(list.map((c) => ({ name: c.name, phone: c.phone })));
      setEditing(circle.people.length === 0);
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [uid]);

  const update = (next: CircleSettings) => {
    setS(next);
    saveCircle(uid, next).catch(() => {});
  };
  const setPerson = (i: number, k: 'name' | 'phone', v: string) => update({ ...s, people: s.people.map((p, j) => (j === i ? { ...p, [k]: v } : p)) });

  /** Öppnar sms-appen med "Kan du ringa mig?" till en eller flera personer. */
  const askToCall = async (people: CirclePerson[]) => {
    if (people.length === 0) return;
    setBusy(true);
    let link: string | undefined;
    if (s.includePosition) {
      const pos = await quickPosition();
      if (pos) link = mapLink(pos.latitude, pos.longitude);
      else Alert.alert('Ingen position', 'Positionen gick inte att hämta. Meddelandet skickas utan plats.');
    }
    const body = callMeText(link ? { link } : undefined);
    await Linking.openURL(groupSmsUrl(people.map((p) => p.phone), body)).catch(() =>
      Alert.alert('Det gick inte att öppna sms', 'Skriv ett sms själv: "Kan du ringa mig?"'),
    );
    setBusy(false);
  };

  if (!loaded) return <View style={styles.screen} />;

  const ready = reachable(s);
  const added = new Set(s.people.map((p) => dialable(p.phone)));
  const suggestions = suggested.filter((p) => !added.has(dialable(p.phone)));
  const full = s.people.length >= MAX_CIRCLE;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>{CIRCLE_INTRO}</Text>

        <SafeButton onEdit={() => navigation.navigate('Safe Message')} />

        {!editing && (
          <>
            {ready.length > 1 && (
              <Pressable
                onPress={() => askToCall(ready)}
                disabled={busy}
                style={({ pressed }) => [styles.all, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={`Be alla ${ready.length} i kretsen att ringa dig`}
              >
                <Text style={styles.allText}>{`📣 Be hela kretsen ringa mig (${ready.length})`}</Text>
                {busy && <ActivityIndicator color={colors.onPrimary} />}
              </Pressable>
            )}
            {s.people.map((p, i) => {
              const ok = dialable(p.phone).length >= 3;
              return (
                <View key={i} style={styles.card}>
                  <Text style={styles.name}>{p.name || 'Utan namn'}</Text>
                  <Text style={styles.phone}>{p.phone || 'Inget nummer'}</Text>
                  {ok && (
                    <View style={styles.actions}>
                      <Pressable onPress={() => callPerson(p)} style={({ pressed }) => [styles.action, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={`Ring ${p.name || p.phone}`}>
                        <Text style={styles.actionText}>📞 Ring</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => askToCall([p])}
                        disabled={busy}
                        style={({ pressed }) => [styles.action, pressed && styles.pressed]}
                        accessibilityRole="button"
                        accessibilityLabel={`Be ${p.name || p.phone} att ringa dig`}
                      >
                        <Text style={styles.actionText}>💬 Be om samtal</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              );
            })}
            <Pressable onPress={() => setEditing(true)} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]} accessibilityRole="button">
              <Text style={styles.secondaryText}>Ändra kretsen</Text>
            </Pressable>
          </>
        )}

        {editing && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Vilka finns i din krets?</Text>
            <Text style={styles.hint}>Tre till fem personer brukar vara lagom. Du kan ha högst {MAX_CIRCLE}.</Text>
            {s.people.map((p, i) => (
              <View key={i} style={styles.group}>
                <TextInput style={styles.input} value={p.name} onChangeText={(v) => setPerson(i, 'name', v)} placeholder="Namn" placeholderTextColor={colors.muted} accessibilityLabel={`Person ${i + 1}, namn`} />
                <TextInput
                  style={styles.input}
                  value={p.phone}
                  onChangeText={(v) => setPerson(i, 'phone', v)}
                  placeholder="Telefonnummer"
                  placeholderTextColor={colors.muted}
                  keyboardType="phone-pad"
                  accessibilityLabel={`Person ${i + 1}, telefon`}
                />
                <Pressable onPress={() => update({ ...s, people: s.people.filter((_, j) => j !== i) })} style={styles.remove} accessibilityRole="button" accessibilityLabel={`Ta bort person ${i + 1}`}>
                  <Text style={styles.removeText}>Ta bort</Text>
                </Pressable>
              </View>
            ))}
            {!full && (
              <Pressable onPress={() => update({ ...s, people: [...s.people, { name: '', phone: '' }] })} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]} accessibilityRole="button">
                <Text style={styles.secondaryText}>+ Lägg till person</Text>
              </Pressable>
            )}
            {!full && suggestions.length > 0 && (
              <>
                <Text style={styles.sub}>Förslag från dina andra listor</Text>
                <View style={styles.chips}>
                  {suggestions.map((p) => (
                    <Pressable
                      key={`${p.name}-${p.phone}`}
                      onPress={() => update({ ...s, people: [...s.people, p] })}
                      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
                      accessibilityRole="button"
                      accessibilityLabel={`Lägg till ${p.name || p.phone}`}
                    >
                      <Text style={styles.chipText}>{`+ ${p.name || p.phone}`}</Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}
            <Pressable onPress={() => setEditing(false)} style={({ pressed }) => [styles.done, pressed && styles.pressed]} accessibilityRole="button">
              <Text style={styles.doneText}>Klar</Text>
            </Pressable>
          </View>
        )}

        <View style={[styles.card, styles.row]}>
          <View style={styles.flex}>
            <Text style={styles.label}>Ta med min position</Text>
            <Text style={styles.hint}>En kartlänk läggs till i sms:et. Positionen skickas bara i ditt sms – aldrig till REDO.</Text>
          </View>
          <Switch value={s.includePosition} onValueChange={(v) => update({ ...s, includePosition: v })} accessibilityLabel="Ta med min position" trackColor={{ true: colors.successBg, false: colors.border }} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sub}>Så här blir meddelandet</Text>
          <Text style={styles.preview}>{callMeText(s.includePosition ? { link: '[kartlänk]' } : undefined)}</Text>
        </View>

        <Text style={styles.footer}>Är det akut? Ring 112. Personerna sparas bara på din telefon.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    intro: { fontSize: 16, color: colors.text, lineHeight: 23, marginBottom: spacing.md },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.headingSoft },
    name: { fontSize: 19, color: colors.text, fontFamily: fonts.headingSoft },
    phone: { fontSize: 14, color: colors.muted, marginTop: 2 },
    actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
    action: { flex: 1, borderWidth: 1, borderColor: colors.primary, borderRadius: radius.md, paddingVertical: 10, alignItems: 'center' },
    actionText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
    all: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.primary, borderRadius: radius.lg, paddingVertical: 14, marginBottom: spacing.md },
    allText: { color: colors.onPrimary, fontWeight: '800', fontSize: 16 },
    label: { fontSize: 16, fontWeight: '700', color: colors.text },
    hint: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 20 },
    sub: { fontSize: 14, fontWeight: '700', color: colors.muted, marginTop: spacing.md },
    group: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
    input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.text, backgroundColor: colors.background, marginBottom: 8 },
    remove: { alignSelf: 'flex-end', paddingVertical: 4 },
    removeText: { color: colors.muted, fontWeight: '600' },
    secondary: { marginTop: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.primary, borderRadius: radius.md, paddingVertical: 10, alignItems: 'center' },
    secondaryText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.sm },
    chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceAlt },
    chipText: { color: colors.text, fontWeight: '600' },
    done: { marginTop: spacing.md, backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center' },
    doneText: { color: colors.onPrimary, fontWeight: '800', fontSize: 16 },
    preview: { fontSize: 15, color: colors.text, marginTop: 6, lineHeight: 22, fontStyle: 'italic' },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
  });
