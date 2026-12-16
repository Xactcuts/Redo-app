import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { useEntitlement } from '../access/EntitlementContext';
import { SHOW_ENTERPRISE_TIER, TIER_LABEL, TIER_PERKS, TIERS } from '../access/tiers';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Upgrade'>;

const HOW: Record<(typeof TIERS)[number], string> = {
  free: 'Ladda ner appen.',
  premium: 'Abonnemang i appen, per månad eller år.',
  enterprise: 'Avtal med REDO. Du går med via en kod eller ditt företagskonto.',
};

/** Fas 1: information om nivåerna. Riktiga köp kommer i fas 2. */
export default function UpgradeScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const { tier: current, canOverride } = useEntitlement();
  const wanted = route.params?.tier;
  // Företag visas inte i gratisversionen (SHOW_ENTERPRISE_TIER, beslut 2026-12-16) – utom när den
  // redan är vald i utvecklarbyggets nivåväljare.
  const shown = TIERS.filter((t) => t !== 'enterprise' || SHOW_ENTERPRISE_TIER || current === 'enterprise');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Text style={styles.lead}>{`REDO finns i ${shown.length === 2 ? 'två' : 'tre'} nivåer. Krisstöd, stödlinjer och SOS är alltid gratis och kräver aldrig konto.`}</Text>

      {shown.map((t) => {
        const isCurrent = t === current;
        return (
          <View key={t} style={[styles.card, t === wanted && styles.cardWanted]}>
            <View style={styles.row}>
              <Text style={styles.cardTitle}>{TIER_LABEL[t]}</Text>
              {isCurrent && (
                <View style={styles.current}>
                  <Text style={styles.currentText}>Din nivå</Text>
                </View>
              )}
            </View>
            <Text style={styles.cardText}>{TIER_PERKS[t]}</Text>
            <Text style={styles.how}>{HOW[t]}</Text>
          </View>
        );
      })}

      <View style={styles.note}>
        <Text style={styles.noteTitle}>Köp kommer snart</Text>
        <Text style={styles.noteText}>Det går ännu inte att köpa Premium i appen.</Text>
        {canOverride && (
          <Pressable onPress={() => navigation.navigate('Settings')} style={styles.link} accessibilityRole="button">
            <Text style={styles.linkText}>Testbygge: välj nivå under Inställningar →</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  lead: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  cardWanted: { borderColor: colors.primary, borderWidth: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  cardText: { fontSize: 14, color: colors.text, marginTop: 6, lineHeight: 21 },
  how: { fontSize: 13, color: colors.muted, marginTop: spacing.sm, lineHeight: 19 },
  current: { backgroundColor: colors.successBg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  currentText: { color: colors.onSuccess, fontSize: 12, fontWeight: '800' },
  note: { backgroundColor: colors.infoSoft, borderRadius: radius.lg, padding: spacing.lg },
  noteTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  noteText: { fontSize: 14, color: colors.text, marginTop: 4, lineHeight: 20 },
  link: { marginTop: spacing.sm, paddingVertical: 6 },
  linkText: { color: colors.info, fontWeight: '700' },
});
