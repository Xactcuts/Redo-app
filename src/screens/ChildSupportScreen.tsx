import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import HelplineList, { callHelpline } from '../components/HelplineList';
import { useAuth } from '../auth/AuthContext';
import { NET_BULLYING, NET_TIPS, NET_WARNING } from '../data/childSupportGuides';
import { CHILD_CALL_LINES, CHILD_CHAT_LINES } from '../data/support';
import {
  CHILD_PLAN_PRIVACY,
  deleteChildPlan,
  dialable,
  emptyChildPlan,
  isChildPlanEmpty,
  loadChildPlan,
  saveChildPlan,
  type ChildPlan,
} from '../data/safetyPlan';
import type { RootStackParamList } from '../navigation/types';
import { ContactEditor, ListEditor } from './VulnerabilityScreen';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Child Support'>;
type Tab = 'call' | 'chat' | 'net' | 'plan';

const LIST_SECTIONS = [
  { key: 'worries', emoji: '🌧️', title: 'Det här gör mig ledsen eller rädd', placeholder: 'T.ex. "när det bråkas hemma"' },
  { key: 'feelBetter', emoji: '🧸', title: 'Det här hjälper mig att må lite bättre', placeholder: 'T.ex. "krama gosedjuret", "rita", "musik"' },
  { key: 'safePlaces', emoji: '🏠', title: 'Trygga platser jag kan gå till', placeholder: 'T.ex. "mormors hus", "biblioteket"' },
] as const;

export default function ChildSupportScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'call');

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, styles.hero]}>
          <Text style={styles.heroTitle}>Du är viktig 💛</Text>
          <Text style={styles.heroText}>
            Om någon gör dig illa, om du är rädd eller ledsen – det är aldrig ditt fel. Du har rätt att få hjälp, och det
            finns vuxna som vill lyssna på dig.
          </Text>
          <Pressable
            onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
            style={({ pressed }) => [styles.danger, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Ring 112 – om du är i fara"
          >
            <Text style={styles.dangerText}>Är du i fara? Ring 112</Text>
          </Pressable>
        </View>

        <View style={styles.tabs} accessibilityRole="tablist">
          {([['call', '📞 Ring'], ['chat', '💬 Chatta'], ['net', '🛡️ Nätet'], ['plan', '🛟 Min plan']] as const).map(([key, label]) => (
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

        {tab === 'call' && <Call />}
        {tab === 'chat' && <Chat />}
        {tab === 'net' && <Net />}
        {tab === 'plan' && <ChildPlanView />}

        <Pressable
          onPress={() => navigation.navigate('Parent Support')}
          style={({ pressed }) => [styles.card, styles.adultCard, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <View style={styles.flex}>
            <Text style={styles.adultTitle}>Är du vuxen och orolig för ett barn?</Text>
            <Text style={styles.cardText}>Råd om att prata om kris, sorg och skilsmässa – och vart du kan vända dig.</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Call() {
  const styles = useStyles(makeStyles);
  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ring någon</Text>
        <HelplineList lines={CHILD_CALL_LINES} />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Vad händer när jag ringer BRIS?</Text>
        <Text style={styles.paragraph}>
          En vuxen som jobbar på BRIS svarar och lyssnar på dig. Du behöver inte säga vad du heter, och du bestämmer
          själv vad du vill prata om. Det kostar ingenting.
        </Text>
        <Text style={styles.paragraph}>
          Du kan prata om allt – det som händer hemma, i skolan, med kompisar eller inuti dig. Ingenting är för litet
          eller för konstigt.
        </Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Prata med en vuxen du litar på</Text>
        <Text style={styles.paragraph}>
          Det kan vara en förälder, en mor- eller farförälder, en lärare, skolkuratorn eller skolsköterskan. Om den första
          vuxna du berättar för inte lyssnar – berätta för någon annan.
        </Text>
        <Text style={styles.paragraph}>Du kan börja så här:</Text>
        <View style={styles.quote}>
          <Text style={styles.quoteText}>"Kan jag få prata med dig? Det är något som är jobbigt och jag vet inte vad jag ska göra."</Text>
        </View>
        <Text style={styles.paragraph}>Det är också okej att skriva det på en lapp eller i ett sms.</Text>
      </View>
    </>
  );
}

function Chat() {
  const styles = useStyles(makeStyles);
  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Chatta eller skriv</Text>
        <Text style={styles.cardText}>
          Om det känns svårt att prata kan du skriva i stället. Du får vara anonym. Tryck på "Webb" för att öppna
          chatten.
        </Text>
        <HelplineList lines={CHILD_CHAT_LINES} tone="calm" />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tänk på det här när du chattar</Text>
        <Text style={styles.paragraph}>• Använd tjänster som du vet är trygga, som de här.</Text>
        <Text style={styles.paragraph}>• Berätta aldrig var du bor eller skicka bilder till någon du inte känner.</Text>
        <Text style={styles.paragraph}>• Om någon på nätet gör dig rädd eller illa – berätta för en vuxen eller BRIS.</Text>
      </View>
    </>
  );
}

function Net() {
  const styles = useStyles(makeStyles);
  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{NET_BULLYING.title}</Text>
        <Text style={styles.paragraph}>{NET_BULLYING.intro}</Text>
        {NET_BULLYING.steps.map((t) => (
          <Text key={t} style={styles.paragraph}>{`• ${t}`}</Text>
        ))}
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{NET_WARNING.title}</Text>
        <Text style={styles.paragraph}>{NET_WARNING.intro}</Text>
        {NET_WARNING.signs.map((t) => (
          <Text key={t} style={styles.paragraph}>{`• ${t}`}</Text>
        ))}
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Så gör du</Text>
        {NET_WARNING.steps.map((st, i) => (
          <View key={st.title} style={styles.netStep}>
            <View style={styles.netNo}>
              <Text style={styles.netNoText}>{String(i + 1)}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.contactName}>{st.title}</Text>
              <Text style={styles.netText}>{st.text}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={[styles.card, styles.hero]}>
        <Text style={styles.paragraph}>{NET_WARNING.notYourFault}</Text>
        <Pressable
          onPress={() => callHelpline({ title: 'BRIS', text: '', tel: '116111' })}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ring BRIS 116 111"
        >
          <Text style={styles.buttonText}>Ring BRIS 116 111</Text>
        </Pressable>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Bra att tänka på</Text>
        {NET_TIPS.map((t) => (
          <Text key={t} style={styles.paragraph}>{`• ${t}`}</Text>
        ))}
      </View>
    </>
  );
}

function ChildPlanView() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [plan, setPlan] = useState<ChildPlan | null>(null);
  const [draft, setDraft] = useState<ChildPlan | null>(null);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let alive = true;
    loadChildPlan(uid).then((p) => alive && setPlan(p));
    return () => {
      alive = false;
    };
  }, [uid]);

  async function save() {
    if (!draft) return;
    setSaving(true);
    try {
      await saveChildPlan(uid, draft);
      setPlan(draft);
      setDraft(null);
      setNote({ ok: true, text: 'Din plan är sparad. Bra jobbat! ⭐' });
    } catch {
      setNote({ ok: false, text: 'Det gick inte att spara. Försök igen.' });
    } finally {
      setSaving(false);
    }
  }

  const erase = () =>
    Alert.alert('Radera din plan?', 'Allt du har skrivit i planen tas bort från telefonen.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Radera',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteChildPlan(uid);
            setPlan(emptyChildPlan());
            setNote({ ok: true, text: 'Planen är raderad.' });
          } catch {
            setNote({ ok: false, text: 'Det gick inte att radera planen. Försök igen.' });
          }
        },
      },
    ]);

  const privacy = <Text style={styles.privacy}>{CHILD_PLAN_PRIVACY}</Text>;

  if (!plan) return <ActivityIndicator color={colors.primary} style={styles.loading} />;

  if (draft) {
    return (
      <>
        <Text style={styles.intro}>Skriv det du vill. Du kan ändra när du vill, och du kan göra planen tillsammans med en vuxen du litar på.</Text>
        <View style={styles.card}>{privacy}</View>
        {LIST_SECTIONS.slice(0, 2).map((s) => (
          <View key={s.key} style={styles.card}>
            <Text style={styles.cardTitle}>{`${s.emoji} ${s.title}`}</Text>
            <ListEditor items={draft[s.key]} placeholder={s.placeholder} onChange={(v) => setDraft({ ...draft, [s.key]: v })} />
          </View>
        ))}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🧑‍🤝‍🧑 Vuxna jag kan prata med</Text>
          <ContactEditor items={draft.adults} placeholder='T.ex. "mormor" eller "skolkuratorn"' onChange={(v) => setDraft({ ...draft, adults: v })} />
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{`${LIST_SECTIONS[2].emoji} ${LIST_SECTIONS[2].title}`}</Text>
          <ListEditor items={draft.safePlaces} placeholder={LIST_SECTIONS[2].placeholder} onChange={(v) => setDraft({ ...draft, safePlaces: v })} />
        </View>
        <View style={styles.row}>
          <Pressable onPress={() => setDraft(null)} disabled={saving} style={({ pressed }) => [styles.button, styles.buttonSoft, styles.flex, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={styles.buttonSoftText}>Avbryt</Text>
          </Pressable>
          <View style={styles.gap} />
          <Pressable onPress={save} disabled={saving} style={({ pressed }) => [styles.button, styles.flex, pressed && styles.pressed]} accessibilityRole="button">
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Spara min plan</Text>}
          </Pressable>
        </View>
      </>
    );
  }

  if (isChildPlanEmpty(plan)) {
    return (
      <View style={styles.card}>
        <Text style={styles.big}>🛟</Text>
        <Text style={[styles.cardTitle, styles.center]}>Min trygghetsplan</Text>
        <Text style={[styles.paragraph, styles.center]}>
          En plan för när det känns jobbigt: vad som hjälper dig, vilka vuxna du kan prata med och var du kan vara
          trygg. Gör den när du mår okej, så finns den här när du behöver den.
        </Text>
        {privacy}
        <Pressable onPress={() => setDraft(plan)} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonText}>Gör min plan</Text>
        </Pressable>
        {note && <Text style={[styles.note, !note.ok && styles.noteError]}>{note.text}</Text>}
      </View>
    );
  }

  return (
    <>
      {note && <Text style={[styles.note, styles.noteTop, !note.ok && styles.noteError]}>{note.text}</Text>}
      {LIST_SECTIONS.slice(0, 2).map((s) =>
        plan[s.key].length ? (
          <View key={s.key} style={styles.card}>
            <Text style={styles.cardTitle}>{`${s.emoji} ${s.title}`}</Text>
            {plan[s.key].map((t) => <Text key={t} style={styles.item}>{`• ${t}`}</Text>)}
          </View>
        ) : null,
      )}
      {plan.adults.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🧑‍🤝‍🧑 Vuxna jag kan prata med</Text>
          {plan.adults.map((c) => (
            <View key={`${c.name}-${c.phone}`} style={styles.contactRow}>
              <View style={styles.flex}>
                <Text style={styles.contactName}>{c.name}</Text>
                {c.phone ? <Text style={styles.cardText}>{c.phone}</Text> : null}
              </View>
              {dialable(c.phone) ? (
                <Pressable
                  onPress={() => callHelpline({ title: c.name, text: '', tel: dialable(c.phone) })}
                  style={({ pressed }) => [styles.callButton, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`Ring ${c.name}`}
                >
                  <Text style={styles.callText}>Ring</Text>
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>
      )}
      {plan.safePlaces.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{`${LIST_SECTIONS[2].emoji} ${LIST_SECTIONS[2].title}`}</Text>
          {plan.safePlaces.map((t) => <Text key={t} style={styles.item}>{`• ${t}`}</Text>)}
        </View>
      )}
      <View style={[styles.card, styles.hero]}>
        <Text style={styles.cardTitle}>Om inget hjälper</Text>
        <Text style={styles.paragraph}>Ring BRIS på 116 111. Om du är i fara – ring 112.</Text>
      </View>
      <Pressable onPress={() => setDraft(plan)} style={({ pressed }) => [styles.button, styles.buttonSoft, pressed && styles.pressed]} accessibilityRole="button">
        <Text style={styles.buttonSoftText}>Ändra min plan</Text>
      </Pressable>
      {privacy}
      <Pressable
        onPress={erase}
        style={({ pressed }) => [styles.erase, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Radera min plan"
      >
        <Text style={styles.eraseText}>Radera min plan</Text>
      </Pressable>
    </>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  loading: { marginTop: spacing.xl },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  hero: { backgroundColor: colors.accentSoft, borderColor: colors.border },
  heroTitle: { fontSize: 24, fontWeight: '800', color: colors.text },
  heroText: { fontSize: 17, color: colors.text, marginTop: 8, lineHeight: 25 },
  danger: { marginTop: spacing.md, backgroundColor: colors.danger, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center' },
  dangerText: { color: colors.onDanger, fontSize: 17, fontWeight: '800' },
  tabs: { flexDirection: 'row', backgroundColor: colors.accentSoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 11, paddingHorizontal: 2, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.accentText, fontWeight: '700', fontSize: 14 },
  tabTextOn: { color: colors.text },
  cardTitle: { fontSize: 21, color: colors.text, fontFamily: fonts.headingSoft },
  cardText: { fontSize: 15, color: colors.muted, marginTop: 4, lineHeight: 22 },
  paragraph: { fontSize: 17, color: colors.text, lineHeight: 26, marginTop: spacing.sm },
  intro: { fontSize: 16, color: colors.muted, lineHeight: 23, marginBottom: spacing.md },
  quote: { backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.sm },
  quoteText: { fontSize: 17, color: colors.text, fontStyle: 'italic', lineHeight: 25 },
  big: { fontSize: 52, textAlign: 'center', marginBottom: spacing.sm },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 16, alignItems: 'center', marginTop: spacing.md },
  buttonText: { color: colors.onPrimary, fontSize: 17, fontWeight: '800' },
  buttonSoft: { backgroundColor: colors.primarySoft },
  buttonSoftText: { color: colors.primary, fontSize: 17, fontWeight: '800' },
  row: { flexDirection: 'row' },
  gap: { width: spacing.sm },
  note: { fontSize: 16, color: colors.success, backgroundColor: colors.successSoft, borderRadius: radius.sm, padding: 12, marginTop: spacing.md, textAlign: 'center', fontWeight: '600' },
  noteTop: { marginTop: 0, marginBottom: spacing.md },
  noteError: { color: colors.dangerText, backgroundColor: colors.dangerSoft },
  privacy: { fontSize: 15, color: colors.text, marginTop: spacing.md, lineHeight: 22, fontWeight: '600' },
  erase: { alignSelf: 'center', paddingVertical: spacing.md, marginTop: spacing.sm },
  eraseText: { color: colors.primary, fontWeight: '800', fontSize: 16 },
  item: { fontSize: 17, color: colors.text, marginTop: spacing.sm, lineHeight: 24 },
  contactRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  contactName: { fontSize: 17, fontWeight: '700', color: colors.text },
  callButton: { backgroundColor: colors.primary, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10, marginLeft: spacing.sm },
  callText: { color: colors.onPrimary, fontWeight: '800', fontSize: 15 },
  pressed: { opacity: 0.7 },
  netStep: { flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.md },
  netNo: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md, marginTop: 2 },
  netNoText: { color: colors.onPrimary, fontWeight: '800' },
  netText: { fontSize: 16, color: colors.text, lineHeight: 23, marginTop: 2 },
  adultCard: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.lg },
  adultTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  chevron: { fontSize: 26, color: colors.primary, marginLeft: spacing.sm },
});
