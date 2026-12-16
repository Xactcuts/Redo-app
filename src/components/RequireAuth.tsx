import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useAuth } from '../auth/AuthContext';
import { ACCOUNTS_ENABLED } from '../auth/accounts';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = {
  children: React.ReactNode;
  /** Vad användaren får genom att logga in, t.ex. "spara din säkerhetsplan". */
  reason: string;
};

/** Visar innehållet bara för inloggade. Andra får en vänlig uppmaning att logga in. */
export default function RequireAuth({ children, reason }: Props) {
  const { user } = useAuth();
  if (user) return <>{children}</>;
  return <LoginPrompt reason={reason} />;
}

/** För skärmar där allt innehåll sparas – visar inloggningsuppmaningen som hela skärmen. */
export function withAuth<P extends object>(Screen: React.ComponentType<P>, reason: string) {
  function Gated(props: P) {
    const styles = useStyles(makeStyles);
    const { user } = useAuth();
    if (user) return <Screen {...props} />;
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
        {ACCOUNTS_ENABLED ? <LoginPrompt reason={reason} /> : <ComingLater />}
      </ScrollView>
    );
  }
  Gated.displayName = `withAuth(${Screen.displayName || Screen.name || 'Screen'})`;
  return Gated;
}

/** Visas i stället för inloggningen när appen saknar konton (ACCOUNTS_ENABLED = false). */
function ComingLater() {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.card}>
      <Text style={styles.emoji}>🌱</Text>
      <Text style={styles.title}>Kommer i en senare version</Text>
      <Text style={styles.text}>Den här delen behöver kunna spara din historik och finns inte med än. Allt annat i appen fungerar som vanligt.</Text>
    </View>
  );
}

/** Uppmaning att logga in. Ritar ingenting när appen saknar konton (ACCOUNTS_ENABLED = false). */
export function LoginPrompt({ reason }: { reason: string }) {
  if (!ACCOUNTS_ENABLED) return null;
  return <LoginPromptCard reason={reason} />;
}

function LoginPromptCard({ reason }: { reason: string }) {
  const styles = useStyles(makeStyles);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  return (
    <View style={styles.card}>
      <Text style={styles.emoji}>🔒</Text>
      <Text style={styles.title}>{`Logga in för att ${reason}`}</Text>
      <Text style={styles.text}>
        Det du sparar är privat och kopplat till ditt konto, så att bara du kan se det. Allt annat i appen fungerar utan
        konto.
      </Text>
      <Pressable
        onPress={() => navigation.navigate('Login')}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>Logga in eller skapa konto</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, alignItems: 'center' },
  emoji: { fontSize: 36, marginBottom: spacing.sm },
  title: { fontSize: 17, fontWeight: '700', color: colors.text, textAlign: 'center' },
  text: { fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: 20, marginTop: spacing.md, alignSelf: 'stretch', alignItems: 'center' },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  pressed: { opacity: 0.7 },
});
