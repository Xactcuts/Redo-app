import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../../firebaseConfig';
import type { StackScreenProps } from '@react-navigation/stack';
import { useAuth } from '../auth/AuthContext';
import { recordConsent } from '../data/userData';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Login'>;
type Mode = 'login' | 'register';

function errorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-email':
      return 'E-postadressen ser inte rätt ut.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Fel e-post eller lösenord.';
    case 'auth/email-already-in-use':
      return 'Det finns redan ett konto med den e-postadressen.';
    case 'auth/weak-password':
      return 'Lösenordet måste vara minst 6 tecken.';
    case 'auth/too-many-requests':
      return 'För många försök. Vänta en stund och försök igen.';
    case 'auth/network-request-failed':
      return 'Ingen internetanslutning. Kontrollera nätverket och försök igen.';
    case 'auth/invalid-api-key':
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      return 'Firebase är inte konfigurerat ännu. Fyll i dina uppgifter i firebaseConfig.js.';
    default:
      return 'Något gick fel. Försök igen.';
  }
}

export default function LoginScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { refreshUser } = useAuth();
  const close = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home'));
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [consentPolicy, setConsentPolicy] = useState(false);
  const [consentAge, setConsentAge] = useState(false);

  const isRegister = mode === 'register';

  async function handleSubmit() {
    setError(null);
    setInfo(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Fyll i både e-post och lösenord.');
      return;
    }
    if (isRegister && password.length < 6) {
      setError('Lösenordet måste vara minst 6 tecken.');
      return;
    }
    if (isRegister && !(consentPolicy && consentAge)) {
      setError('Du behöver godkänna båda punkterna för att skapa ett konto.');
      return;
    }
    setBusy(true);
    try {
      if (isRegister) {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        // Uttryckligt samtycke till behandling av hälsouppgifter (GDPR art. 9.2 a).
        await recordConsent(cred.user.uid).catch(() => {});
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
          await refreshUser();
        }
      } else {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
      }
      close(); // tillbaka dit användaren var
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  async function handleReset() {
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError('Skriv din e-postadress först, så skickar vi en länk.');
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo('Om adressen finns hos oss har vi skickat en länk för att välja nytt lösenord.');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    setMode(isRegister ? 'login' : 'register');
    setError(null);
    setInfo(null);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable onPress={close} style={styles.closeButton} accessibilityRole="button" accessibilityLabel="Fortsätt utan konto">
          <Text style={styles.closeText}>✕ Fortsätt utan konto</Text>
        </Pressable>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.logo}>
            <Text style={styles.logoEmoji}>🌿</Text>
          </View>
          <Text style={styles.title}>{isRegister ? 'Skapa konto' : 'Välkommen tillbaka'}</Text>
          <Text style={styles.subtitle}>
            {isRegister
              ? 'Ett lugnt ställe att följa hur du mår, dag för dag.'
              : 'Logga in för att fortsätta där du slutade.'}
          </Text>

          <View style={styles.card}>
            {isRegister && (
              <Field label="Vad vill du kallas?">
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Ditt namn (valfritt)"
                  placeholderTextColor={colors.muted}
                  autoComplete="name"
                  textContentType="name"
                  returnKeyType="next"
                />
              </Field>
            )}
            <Field label="E-post">
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="namn@exempel.se"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
              />
            </Field>
            <Field label="Lösenord">
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder={isRegister ? 'Minst 6 tecken' : 'Ditt lösenord'}
                placeholderTextColor={colors.muted}
                secureTextEntry
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                textContentType={isRegister ? 'newPassword' : 'password'}
                returnKeyType="go"
                onSubmitEditing={handleSubmit}
              />
            </Field>

            {isRegister && (
              <View style={styles.consents}>
                <Consent
                  checked={consentPolicy}
                  onToggle={() => setConsentPolicy((c) => !c)}
                  label="Jag har läst integritetspolicyn och samtycker till att mina uppgifter, även hälsouppgifter, sparas för att jag ska kunna använda appen. Jag kan återkalla samtycket när som helst."
                />
                <Pressable onPress={() => navigation.navigate('Privacy Policy')} accessibilityRole="link" style={styles.policyLink}>
                  <Text style={styles.link}>Läs integritetspolicyn</Text>
                </Pressable>
                <Consent
                  checked={consentAge}
                  onToggle={() => setConsentAge((c) => !c)}
                  label="Jag är 13 år eller äldre, eller har min vårdnadshavares samtycke."
                />
              </View>
            )}

            {error && <Text style={[styles.notice, styles.noticeError]}>{error}</Text>}
            {info && <Text style={[styles.notice, styles.noticeInfo]}>{info}</Text>}

            <Pressable
              onPress={handleSubmit}
              disabled={busy}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
                busy && styles.buttonDisabled,
              ]}
              accessibilityRole="button"
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>{isRegister ? 'Skapa konto' : 'Logga in'}</Text>
              )}
            </Pressable>

            {!isRegister && (
              <Pressable onPress={handleReset} disabled={busy} style={styles.linkButton}>
                <Text style={styles.link}>Glömt lösenordet?</Text>
              </Pressable>
            )}
          </View>

          <Pressable onPress={switchMode} disabled={busy} style={styles.switch}>
            <Text style={styles.switchText}>
              {isRegister ? 'Har du redan ett konto? ' : 'Ny här? '}
              <Text style={styles.link}>{isRegister ? 'Logga in' : 'Skapa konto'}</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Consent({ checked, onToggle, label }: { checked: boolean; onToggle: () => void; label: string }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      onPress={onToggle}
      style={styles.consent}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
    >
      <View style={[styles.box, checked && styles.boxOn]}>{checked && <Text style={styles.tick}>✓</Text>}</View>
      <Text style={styles.consentText}>{label}</Text>
    </Pressable>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  logo: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  logoEmoji: { fontSize: 34 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, textAlign: 'center' },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    lineHeight: 21,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  field: { marginBottom: spacing.md },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
  },
  notice: { fontSize: 14, borderRadius: radius.sm, padding: 12, marginBottom: spacing.md, lineHeight: 20 },
  noticeError: { color: colors.dangerText, backgroundColor: colors.dangerSoft },
  noticeInfo: { color: colors.success, backgroundColor: colors.successSoft },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 15,
    alignItems: 'center',
  },
  buttonPressed: { backgroundColor: colors.primaryPressed },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  linkButton: { alignSelf: 'center', marginTop: spacing.md, padding: spacing.xs },
  link: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  switch: { alignSelf: 'center', marginTop: spacing.lg, padding: spacing.sm },
  consents: { marginBottom: spacing.md },
  consent: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 6 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.primary, marginRight: 10, marginTop: 1, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.primary },
  tick: { color: colors.onPrimary, fontWeight: '800', fontSize: 13 },
  consentText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 19 },
  policyLink: { marginLeft: 32, marginBottom: 6 },
  closeButton: { alignSelf: 'flex-end', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  closeText: { color: colors.muted, fontWeight: '600', fontSize: 14 },
  switchText: { color: colors.muted, fontSize: 15 },
});
