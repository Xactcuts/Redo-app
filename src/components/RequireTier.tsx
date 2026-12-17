import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useEntitlement } from '../access/EntitlementContext';
import { requiredTier, TIER_LABEL, TIER_PERKS, type Route, type Tier } from '../access/tiers';
import { billingSupported } from '../billing/store';
import { useRestorePurchase } from '../billing/useRestorePurchase';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = {
  children: React.ReactNode;
  /** Vad som spärras, t.ex. "humördagboken". */
  feature: string;
} & ({ route: Route; tier?: never } | { tier: Tier; route?: never });

/** Visar innehållet bara för den som har nivån. Andra får ett kort om vad som krävs. */
export default function RequireTier({ children, feature, route, tier }: Props) {
  const { allows } = useEntitlement();
  const need = tier ?? requiredTier(route!);
  if (allows(need)) return <>{children}</>;
  return <UpgradePrompt tier={need} feature={feature} />;
}

/** För skärmar som kräver en nivå – visar UpgradePrompt som hela skärmen. */
export function withTier<P extends object>(Screen: React.ComponentType<P>, route: Route, feature?: string) {
  function Gated(props: P) {
    const styles = useStyles(makeStyles);
    const { hasAccess } = useEntitlement();
    if (hasAccess(route)) return <Screen {...props} />;
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
        <UpgradePrompt tier={requiredTier(route)} feature={feature} showBack />
      </ScrollView>
    );
  }
  Gated.displayName = `withTier(${Screen.displayName || Screen.name || 'Screen'})`;
  return Gated;
}

export function UpgradePrompt({ tier, feature, showBack }: { tier: Tier; feature?: string; showBack?: boolean }) {
  const styles = useStyles(makeStyles);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  // Inget köp startar här. Google Play kontaktas bara om användaren trycker på Återställ köp.
  const { restoring, restore } = useRestorePurchase();
  const label = TIER_LABEL[tier];
  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home'));
  return (
    <View style={styles.card}>
      <Text style={styles.emoji}>🔒</Text>
      <Text style={styles.title}>{feature ? `${capitalize(feature)} ingår i ${label}` : `Det här ingår i ${label}`}</Text>
      <Text style={styles.text}>{TIER_PERKS[tier]}</Text>
      <Pressable
        onPress={() => navigation.navigate('Upgrade', { tier })}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>{`Se ${label}`}</Text>
      </Pressable>
      {tier === 'premium' && billingSupported() && (
        <Pressable onPress={restore} disabled={restoring} style={styles.back} accessibilityRole="button">
          <Text style={styles.backText}>{restoring ? 'Söker efter köp …' : 'Återställ köp'}</Text>
        </Pressable>
      )}
      {showBack && (
        <Pressable onPress={back} style={styles.back} accessibilityRole="button">
          <Text style={styles.backText}>Tillbaka</Text>
        </Pressable>
      )}
      <Text style={styles.small}>Krisstöd, stödlinjer och SOS är alltid gratis.</Text>
    </View>
  );
}

/** Liten märkning, t.ex. "🔒 Premium", på verktyg som användaren saknar tillgång till. */
export function TierBadge({ tier, locked = true }: { tier: Tier; locked?: boolean }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.badge} accessibilityLabel={`Kräver ${TIER_LABEL[tier]}`}>
      <Text style={styles.badgeText}>{`${locked ? '🔒 ' : ''}${TIER_LABEL[tier]}`}</Text>
    </View>
  );
}

/** Nivån som krävs för skärmen, eller null om användaren redan har tillgång. */
export function useLockedTier(route: Route): Tier | null {
  const { hasAccess } = useEntitlement();
  return hasAccess(route) ? null : requiredTier(route);
}

/**
 * Märkning vid en länk till en låst skärm, så att länken aldrig känns död: "🔒 Premium" och en förklaring.
 * Länken öppnar fortfarande skärmen, som då visar UpgradePrompt. Visas inte när användaren har nivån.
 */
export function LockedLinkHint({ route }: { route: Route }) {
  const styles = useStyles(makeStyles);
  const tier = useLockedTier(route);
  if (!tier) return null;
  const label = TIER_LABEL[tier];
  return (
    <View style={styles.hint}>
      <TierBadge tier={tier} />
      <Text style={styles.hintText}>{`Ingår i ${label}. Tryck för att se vad ${label} ger.`}</Text>
    </View>
  );
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Gult (accent) bara som yta med mörk text (onAccent), enligt färgreglerna i CLAUDE.md.
const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg },
  card: { backgroundColor: colors.accent, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, alignItems: 'center' },
  emoji: { fontSize: 36, marginBottom: spacing.sm },
  title: { fontSize: 17, fontWeight: '800', color: colors.onAccent, textAlign: 'center' },
  text: { fontSize: 14, color: colors.onAccent, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: 20, marginTop: spacing.md, alignSelf: 'stretch', alignItems: 'center' },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  back: { marginTop: spacing.sm, padding: spacing.sm },
  backText: { color: colors.onAccent, fontWeight: '700', textDecorationLine: 'underline' },
  small: { fontSize: 12, color: colors.onAccent, marginTop: spacing.sm, textAlign: 'center' },
  pressed: { opacity: 0.7 },
  badge: { backgroundColor: colors.accent, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start', marginTop: 4 },
  badgeText: { color: colors.onAccent, fontSize: 11, fontWeight: '800' },
  hint: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 4 },
  hintText: { flexShrink: 1, fontSize: 12, color: colors.muted, marginTop: 4 },
});
