import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { sendPasswordResetEmail, signOut, updateProfile } from 'firebase/auth';
import { auth } from '../../firebaseConfig';
import { useAuth } from '../auth/AuthContext';
import { ACCOUNTS_ENABLED } from '../auth/accounts';
import AppearancePicker from '../components/AppearancePicker';
import DvHiddenSwitch from '../components/DvHiddenSwitch';
import ReminderSettings from '../components/ReminderSettings';
import TierPicker from '../components/TierPicker';
import DemoPositionPicker from '../components/DemoPositionPicker';
import FeedbackButton from '../components/FeedbackButton';
import { APP_VERSION_LABEL } from '../appVersion';
import { useEntitlement } from '../access/EntitlementContext';
import { canOverrideTier } from '../access/override';
import { TIER_LABEL } from '../access/tiers';
import { billingSupported } from '../billing/store';
import { openManage } from '../billing/useRestorePurchase';
import { LoginPrompt } from '../components/RequireAuth';
import { PRIVACY_VERSION } from '../data/privacyPolicy';
import { clearLocalData, deleteAccount, deleteUserData, exportLocalData, exportUserData, loadConsent } from '../data/userData';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Settings'>;
type Msg = { ok: boolean; text: string } | null;

export default function SettingsScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { user, refreshUser } = useAuth();
  const { tier, canOverride } = useEntitlement();
  const [name, setName] = useState(user?.displayName ?? '');
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<Msg>(null);
  const [consent, setConsent] = useState<{ version: string; acceptedAt: Date | null } | null | undefined>(undefined);
  const [showDelete, setShowDelete] = useState(false);
  const [password, setPassword] = useState('');

  useEffect(() => {
    setName(user?.displayName ?? '');
    if (!user) return;
    let alive = true;
    loadConsent(user.uid).then((c) => alive && setConsent(c));
    return () => {
      alive = false;
    };
  }, [user]);

  async function run(label: string, fn: () => Promise<Msg>) {
    setBusy(label);
    setMsg(null);
    try {
      setMsg(await fn());
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      setMsg({
        ok: false,
        text:
          code === 'auth/wrong-password' || code === 'auth/invalid-credential'
            ? 'Fel lösenord. Försök igen.'
            : code === 'auth/network-request-failed'
              ? 'Ingen internetanslutning. Försök igen när du är uppkopplad.'
              : 'Något gick fel. Försök igen om en stund.',
      });
    } finally {
      setBusy(null);
    }
  }

  const saveName = () =>
    run('name', async () => {
      if (!user) return null;
      await updateProfile(user, { displayName: name.trim() || null });
      await refreshUser();
      return { ok: true, text: 'Ditt namn är sparat.' };
    });

  const resetPassword = () =>
    run('password', async () => {
      if (!user?.email) return null;
      await sendPasswordResetEmail(auth, user.email);
      return { ok: true, text: `Vi har skickat en länk till ${user.email} där du kan välja ett nytt lösenord.` };
    });

  const download = () =>
    run('export', async () => {
      if (!user) return null;
      const data = await exportUserData(user);
      await Share.share({ title: 'Mina data', message: JSON.stringify(data, null, 2) });
      return { ok: true, text: 'Din data är exporterad. Spara den på ett säkert ställe – den innehåller känsliga uppgifter.' };
    });

  // Utan konton: allt som finns sparat på telefonen.
  const downloadLocal = () =>
    run('export', async () => {
      const data = await exportLocalData();
      await Share.share({ title: 'Mina data', message: JSON.stringify(data, null, 2) });
      return { ok: true, text: 'Din data är exporterad. Spara den på ett säkert ställe – den kan innehålla känsliga uppgifter.' };
    });

  const confirmDeleteData = () =>
    Alert.alert(
      'Radera all din data?',
      'Humördagbok, säkerhetsplaner och loggar tas bort permanent. Ditt konto finns kvar. Det går inte att ångra.',
      [
        { text: 'Avbryt', style: 'cancel' },
        {
          text: 'Radera',
          style: 'destructive',
          onPress: () =>
            run('deleteData', async () => {
              if (!user) return null;
              await deleteUserData(user.uid);
              setConsent(null);
              return { ok: true, text: 'All din data är raderad.' };
            }),
        },
      ],
    );

  const confirmDeleteAccount = () =>
    run('deleteAccount', async () => {
      if (!user) return null;
      if (!password) return { ok: false, text: 'Skriv ditt lösenord för att bekräfta.' };
      await deleteAccount(user, password);
      // Inloggningen försvinner automatiskt – gå tillbaka till startsidan.
      navigation.popToTop();
      return { ok: true, text: 'Ditt konto och all data är raderade.' };
    });

  const clearPhone = () =>
    Alert.alert('Rensa data på telefonen?', 'Planer, loggar, checklistor och testresultat tas bort från den här telefonen. Det går inte att ångra.', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Rensa',
        style: 'destructive',
        onPress: () =>
          run('clear', async () => {
            const n = await clearLocalData();
            return { ok: true, text: n ? 'Data på telefonen är rensad.' : 'Det fanns inget sparat på telefonen.' };
          }),
      },
    ]);

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {msg && <Text style={[styles.notice, msg.ok ? styles.ok : styles.err]} accessibilityLiveRegion="polite">{msg.text}</Text>}

        {!ACCOUNTS_ENABLED ? (
          <>
            <Text style={styles.section}>Dina data</Text>
            <View style={styles.card}>
              <Text style={styles.cardText}>
                Allt du sparar i appen finns bara på den här telefonen – aldrig i molnet. Du kan när som helst få ut det,
                eller radera det.
              </Text>
              <Row label="Ladda ner mina data" sub="Allt som är sparat på telefonen, som en fil (JSON)" onPress={downloadLocal} busy={busy === 'export'} />
              <Row label="Rensa data på den här telefonen" sub="Planer, loggar, checklistor och testresultat" onPress={clearPhone} busy={busy === 'clear'} danger />
            </View>
          </>
        ) : !user ? (
          <LoginPrompt reason="hantera ditt konto och din sparade data" />
        ) : (
          <>
            <Text style={styles.section}>Konto</Text>
            <View style={styles.card}>
              <Text style={styles.label}>E-post</Text>
              <Text style={styles.value}>{user.email}</Text>
              <Text style={[styles.label, styles.spaced]}>Vad vill du kallas?</Text>
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, styles.flex]}
                  value={name}
                  onChangeText={setName}
                  placeholder="Ditt namn"
                  placeholderTextColor={colors.muted}
                  accessibilityLabel="Namn"
                />
                <Pressable onPress={saveName} disabled={!!busy} style={({ pressed }) => [styles.small, pressed && styles.pressed]} accessibilityRole="button">
                  {busy === 'name' ? <ActivityIndicator color="#fff" /> : <Text style={styles.smallText}>Spara</Text>}
                </Pressable>
              </View>
              <Row label="Byt lösenord" sub="Vi skickar en länk till din e-post" onPress={resetPassword} busy={busy === 'password'} />
              <Row
                label="Logga ut"
                onPress={() =>
                  Alert.alert('Logga ut?', 'Du kan logga in igen när du vill.', [
                    { text: 'Avbryt', style: 'cancel' },
                    { text: 'Logga ut', style: 'destructive', onPress: () => signOut(auth).then(() => navigation.popToTop()) },
                  ])
                }
              />
            </View>

            <Text style={styles.section}>Dina data</Text>
            <View style={styles.card}>
              <Text style={styles.cardText}>
                Det du sparar i appen är ditt. Du kan när som helst få ut det, eller radera det.
              </Text>
              <Row label="Ladda ner mina data" sub="Allt du har sparat, som en fil (JSON)" onPress={download} busy={busy === 'export'} />
              <Row label="Radera all min data" sub="Kontot finns kvar" onPress={confirmDeleteData} busy={busy === 'deleteData'} danger />
              <Row label="Radera mitt konto" sub="Konto och all data tas bort permanent" onPress={() => setShowDelete((s) => !s)} danger />
              {showDelete && (
                <View style={styles.deleteBox}>
                  <Text style={styles.deleteText}>
                    Det här går inte att ångra. Allt du har sparat försvinner. Skriv ditt lösenord för att bekräfta.
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Lösenord"
                    placeholderTextColor={colors.muted}
                    secureTextEntry
                    autoComplete="current-password"
                    accessibilityLabel="Lösenord för att radera kontot"
                  />
                  <Pressable
                    onPress={confirmDeleteAccount}
                    disabled={!!busy}
                    style={({ pressed }) => [styles.dangerButton, pressed && styles.pressed]}
                    accessibilityRole="button"
                  >
                    {busy === 'deleteAccount' ? <ActivityIndicator color="#fff" /> : <Text style={styles.dangerButtonText}>Radera konto permanent</Text>}
                  </Pressable>
                </View>
              )}
            </View>

            <Text style={styles.section}>Samtycke</Text>
            <View style={styles.card}>
              {consent === undefined ? (
                <ActivityIndicator color={colors.primary} />
              ) : consent ? (
                <Text style={styles.cardText}>
                  {`Du gav ditt samtycke till integritetspolicyn${consent.acceptedAt ? ` ${consent.acceptedAt.toLocaleDateString('sv-SE')}` : ''} (version ${consent.version}).`}
                  {consent.version !== PRIVACY_VERSION ? ' Policyn har uppdaterats sedan dess – läs gärna den nya versionen.' : ''}
                </Text>
              ) : (
                <Text style={styles.cardText}>Vi har inget registrerat samtycke för ditt konto.</Text>
              )}
              <Text style={[styles.cardText, styles.spaced]}>
                Du kan återkalla ditt samtycke när du vill genom att radera din data eller ditt konto ovan.
              </Text>
            </View>
          </>
        )}

        <Text style={styles.section}>Utseende</Text>
        <AppearancePicker />

        <Text style={styles.section}>Nivå</Text>
        <View style={styles.card}>
          <Row label={`Din nivå: ${TIER_LABEL[tier]}`} sub="Se vad som ingår i Premium" onPress={() => navigation.navigate('Upgrade')} />
          {billingSupported() && <Row label="Hantera prenumeration" sub="Säg upp eller ändra Premium i Google Play" onPress={openManage} />}
        </View>
        {canOverride && (
          <>
            <Text style={styles.section}>Testa nivåer</Text>
            <TierPicker />
            <Text style={styles.section}>Demoposition</Text>
            <DemoPositionPicker />
          </>
        )}

        <Text style={styles.section}>Påminnelser</Text>
        <ReminderSettings />

        <Text style={styles.section}>Diskret läge</Text>
        <DvHiddenSwitch />

        <Text style={styles.section}>Integritet</Text>
        <View style={styles.card}>
          <Row label="Integritetspolicy" sub="Hur vi hanterar dina uppgifter" onPress={() => navigation.navigate('Privacy Policy')} />
          {ACCOUNTS_ENABLED && (
            <Row label="Rensa data på den här telefonen" sub="Planer, loggar, checklistor och testresultat" onPress={clearPhone} busy={busy === 'clear'} />
          )}
        </View>

        <Text style={styles.section}>Om appen</Text>
        <View style={styles.card}>
          <Text style={styles.cardText}>
            REDO är ett stöd och ersätter inte vård. Vi läser inte det du skriver. Vid akut fara – ring 112.
          </Text>
          <Text style={[styles.meta, styles.spaced]}>{`Version ${APP_VERSION_LABEL}${canOverrideTier() ? ' · utvecklingsversion' : ''}`}</Text>
        </View>
        <FeedbackButton />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Row({ label, sub, onPress, busy, danger }: { label: string; sub?: string; onPress: () => void; busy?: boolean; danger?: boolean }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} disabled={busy} style={({ pressed }) => [styles.rowItem, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={label}>
      <View style={styles.flex}>
        <Text style={[styles.rowLabel, danger && styles.dangerText]}>{label}</Text>
        {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
      </View>
      {busy ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.chevron}>›</Text>}
    </Pressable>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  section: { fontSize: 13, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.sm, marginBottom: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  cardText: { fontSize: 14, color: colors.muted, lineHeight: 20 },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted },
  value: { fontSize: 16, color: colors.text, marginTop: 2 },
  spaced: { marginTop: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8, fontSize: 15, color: colors.text, backgroundColor: colors.background,
  },
  small: { backgroundColor: colors.primary, borderRadius: radius.sm, paddingHorizontal: 16, paddingVertical: 11, marginLeft: spacing.sm },
  smallText: { color: colors.onPrimary, fontWeight: '700' },
  rowItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, marginTop: spacing.sm },
  rowLabel: { fontSize: 16, fontWeight: '600', color: colors.text },
  rowSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  dangerText: { color: colors.dangerText },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  deleteBox: { backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.sm, gap: spacing.sm },
  deleteText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  dangerButton: { backgroundColor: colors.danger, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center' },
  dangerButtonText: { color: colors.onDanger, fontSize: 16, fontWeight: '800' },
  notice: { fontSize: 14, borderRadius: radius.sm, padding: 12, marginBottom: spacing.md, lineHeight: 20 },
  ok: { color: colors.success, backgroundColor: colors.successSoft },
  err: { color: colors.dangerText, backgroundColor: colors.dangerSoft },
  meta: { fontSize: 12, color: colors.muted },
  pressed: { opacity: 0.7 },
});
