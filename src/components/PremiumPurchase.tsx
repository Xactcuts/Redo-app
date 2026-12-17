import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useEntitlement, type BuyResult } from '../access/EntitlementContext';
import { loadPlans, TERMS_URL, type Plan, type PremiumStatus } from '../billing/premium';
import { billingSupported } from '../billing/store';
import { openManage, PENDING_TEXT, PENDING_TITLE, RESTORE_ANSWER, useRestorePurchase } from '../billing/useRestorePurchase';
import { type Colors, radius, spacing } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

const NAME: Record<Plan['id'], { title: string; per: string; renews: string }> = {
  monthly: { title: 'Månad', per: 'per månad', renews: 'varje månad' },
  yearly: { title: 'År', per: 'per år', renews: 'varje år' },
};

const ANSWER: Record<Exclude<BuyResult, 'active' | 'pending'>, string> = {
  cancelled: 'Köpet avbröts. Du har inte betalat något.',
  changed: 'Erbjudandet i Google Play har ändrats. Kontrollera priset och försök igen.',
  failed: 'Köpet är inte bekräftat. Har du betalat? Kontrollera att du har nät och tryck på Återställ köp.',
};

/** Vad det kostar och hur det förnyas. Ska alltid stå intill köpknappen. */
export function planTerms(p: Plan) {
  const { per, renews } = NAME[p.id];
  return p.trialDays
    ? `Gratis i ${p.trialDays} dagar, sedan ${p.price} ${per}. Förnyas automatiskt ${renews}. Säg upp i Google Play innan provperioden är slut, så betalar du inget.`
    : `${p.price} ${per}. Förnyas automatiskt ${renews} tills du säger upp i Google Play.`;
}

/**
 * Köp av Premium i Nivåer. Appen frågar Google Play när rutan visas – det är ett av de få tillfällen då den
 * gör det (beslut 2026-12-17). Priset och provperioden kommer alltid från Google Play.
 */
export default function PremiumPurchase({ onPrivacy }: { onPrivacy: () => void }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { source, refreshPremium, buyPremium } = useEntitlement();
  const { restoring, restore } = useRestorePurchase();
  const [status, setStatus] = useState<PremiumStatus | 'loading'>('loading');
  const [plans, setPlans] = useState<Plan[]>([]);
  const [buying, setBuying] = useState<Plan['id'] | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const alive = useRef(true);
  const inPurchase = useRef(false);

  const load = useCallback(async () => {
    setStatus('loading');
    let next = await refreshPremium();
    let found: Plan[] = [];
    if (next === 'none') {
      try {
        found = await loadPlans();
      } catch {
        next = 'error';
      }
    }
    if (!alive.current) return;
    setPlans(found);
    setStatus(next);
  }, [refreshPremium]);

  useEffect(() => {
    alive.current = true;
    if (billingSupported()) load();
    return () => {
      alive.current = false;
    };
  }, [load]);

  const buy = async (p: Plan) => {
    // Ett snabbt dubbeltryck hinner före disabled.
    if (inPurchase.current) return;
    inPurchase.current = true;
    setBuying(p.id);
    setAnswer(null);
    const result = await buyPremium(p);
    inPurchase.current = false;
    if (!alive.current) return;
    setBuying(null);
    if (result === 'active' || result === 'pending') setStatus(result);
    else setAnswer(ANSWER[result]);
    if (result === 'changed') await load();
  };

  const onRestore = async () => {
    setAnswer(null);
    const next = await restore();
    if (!alive.current) return;
    // Var priserna redan hämtade ligger de kvar, annars hämtas de nu.
    if (next === 'none' && !plans.length) await load();
    else if (next !== 'error') setStatus(next);
  };

  if (!billingSupported()) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>Köp kommer snart</Text>
        <Text style={styles.text}>Det går ännu inte att köpa Premium på den här telefonen.</Text>
      </View>
    );
  }

  // Sparat Premium gäller även utan kontakt. Säger Google Play nej är nivån redan Gratis (EntitlementContext).
  const owned = source === 'play' || status === 'active';
  const busy = buying !== null || restoring || status === 'loading';

  return (
    <View style={styles.card}>
      {owned ? (
        <>
          <Text style={styles.title}>Du har Premium</Text>
          <Text style={styles.text}>Du säger upp eller ändrar prenumerationen i Google Play.</Text>
        </>
      ) : status === 'loading' ? (
        <View style={styles.row}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.text}>Hämtar priser från Google Play …</Text>
        </View>
      ) : status === 'pending' ? (
        <>
          <Text style={styles.title}>{PENDING_TITLE}</Text>
          <Text style={styles.text}>{PENDING_TEXT}</Text>
        </>
      ) : status === 'error' ? (
        <>
          <Text style={styles.title}>{RESTORE_ANSWER.error[0]}</Text>
          <Text style={styles.text}>{RESTORE_ANSWER.error[1]}</Text>
          <Pressable onPress={load} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={styles.buttonText}>Försök igen</Text>
          </Pressable>
        </>
      ) : plans.length === 0 ? (
        <>
          <Text style={styles.title}>Premium går inte att köpa just nu</Text>
          <Text style={styles.text}>Google Play visar inget erbjudande. Försök igen senare.</Text>
        </>
      ) : (
        <>
          <Text style={styles.title}>Köp Premium</Text>
          {plans.map((p) => (
            <View key={p.id} style={styles.plan}>
              <Text style={styles.planTitle}>{`${NAME[p.id].title} – ${p.price}`}</Text>
              <Text style={styles.terms}>{planTerms(p)}</Text>
              <Pressable
                onPress={() => buy(p)}
                disabled={busy}
                style={({ pressed }) => [styles.button, (pressed || busy) && styles.pressed]}
                accessibilityRole="button"
                accessibilityState={{ disabled: busy, busy: buying === p.id }}
                accessibilityLabel={`${p.trialDays ? 'Prova gratis' : 'Köp'}, ${NAME[p.id].title}. ${planTerms(p)}`}
              >
                {buying === p.id ? (
                  <ActivityIndicator color={colors.onPrimary} />
                ) : (
                  <Text style={styles.buttonText}>{p.trialDays ? `Prova gratis i ${p.trialDays} dagar` : `Köp för ${p.price} ${NAME[p.id].per}`}</Text>
                )}
              </Pressable>
            </View>
          ))}
        </>
      )}

      {answer && !owned && (
        <Text style={styles.answer} accessibilityLiveRegion="polite">
          {answer}
        </Text>
      )}

      <View style={styles.links}>
        {!owned && <TextLink label={restoring ? 'Söker efter köp …' : 'Återställ köp'} onPress={onRestore} disabled={busy} />}
        {source === 'play' && <TextLink label="Hantera prenumeration" onPress={openManage} />}
        {TERMS_URL && <TextLink label="Köpvillkor" onPress={() => Linking.openURL(TERMS_URL!).catch(() => {})} />}
        <TextLink label="Integritetspolicy" onPress={onPrivacy} />
      </View>
    </View>
  );
}

function TextLink({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [styles.link, pressed && styles.pressed]} accessibilityRole="button">
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
    title: { fontSize: 18, fontWeight: '800', color: colors.text },
    text: { fontSize: 14, color: colors.text, marginTop: 4, lineHeight: 21, flexShrink: 1 },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    plan: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
    planTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
    terms: { fontSize: 14, color: colors.text, marginTop: 4, lineHeight: 20 },
    button: { backgroundColor: colors.primary, borderRadius: radius.md, minHeight: 48, paddingVertical: 12, paddingHorizontal: spacing.md, marginTop: spacing.sm, alignItems: 'center', justifyContent: 'center' },
    buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700', textAlign: 'center' },
    answer: { fontSize: 14, color: colors.text, marginTop: spacing.md, lineHeight: 20 },
    links: { marginTop: spacing.md },
    link: { minHeight: 44, justifyContent: 'center' },
    linkText: { color: colors.info, fontSize: 15, fontWeight: '700' },
    pressed: { opacity: 0.7 },
  });
