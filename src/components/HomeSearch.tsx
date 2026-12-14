// Sökrutan på startsidan. Frågan finns bara i minnet (startsidan tömmer den när den lämnas),
// inget sparas och inget skickas. Logiken ligger i src/search/searchIndex.ts.
import React, { useEffect, useMemo, useRef } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import { useEntitlement } from '../access/EntitlementContext';
import { TIER_LABEL, type Route } from '../access/tiers';
import { LINES, helplineLine } from '../data/support';
import { disableKeyboardLearning } from '../search/incognitoKeyboard';
import { KIND_LABEL, isSearching, lockedTier, search, type SearchEntry } from '../search/searchIndex';
import { type Colors, radius, spacing } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';
import { callHelpline } from './HelplineList';
import { TierBadge } from './RequireTier';

export { isSearching };

export const SEARCH_LABEL = 'Sök i REDO';
export const NO_HITS = 'Inga träffar. Behöver du hjälp nu? Ring 112 eller Hjälplinjen 90 390.';
/** Visas inte en gång till i listan när krisblocket redan visar dem. */
const IN_CRISIS_BLOCK = ['line:r112', 'line:hjalplinjen'];

type Props = {
  query: string;
  onChangeQuery: (q: string) => void;
  /** Diskret läge: Våld i nära relationer visas bara på specifika ord. */
  dvHidden: boolean;
  onOpen: (route: Route, params?: object) => void;
};

export default function HomeSearch({ query, onChangeQuery, dvHidden, onOpen }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { tier } = useEntitlement();
  const input = useRef<TextInputInstance>(null);
  const { crisis, hits } = useMemo(() => search(query, { dvHidden }), [query, dvHidden]);
  const active = isSearching(query);
  const shown = crisis ? hits.filter((h) => !IN_CRISIS_BLOCK.includes(h.id)) : hits;

  useEffect(() => {
    disableKeyboardLearning(input.current);
  }, []);

  // Skärmläsaren får höra antalet träffar en kort stund efter att användaren slutat skriva.
  useEffect(() => {
    if (!active) return;
    const msg = `${crisis ? 'Akut hjälp visas överst. ' : ''}${shown.length === 0 ? 'Inga träffar' : `${shown.length} ${shown.length === 1 ? 'träff' : 'träffar'}`}`;
    const t = setTimeout(() => AccessibilityInfo.announceForAccessibility(msg), 500);
    return () => clearTimeout(t);
  }, [active, crisis, shown.length]);

  function open(e: SearchEntry) {
    if (e.line) callHelpline(e.line);
    else if (e.route) onOpen(e.route, e.params);
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.box}>
        <Text style={styles.icon} importantForAccessibility="no" accessibilityElementsHidden>
          🔎
        </Text>
        <TextInput
          ref={input}
          value={query}
          onChangeText={onChangeQuery}
          onFocus={() => disableKeyboardLearning(input.current)}
          placeholder="Sök – till exempel ångest, brand eller vatten"
          placeholderTextColor={colors.muted}
          style={styles.input}
          accessibilityLabel={SEARCH_LABEL}
          accessibilityHint="Skriv till exempel ångest, brand eller vatten"
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          importantForAutofill="no"
          textContentType="none"
          autoCapitalize="none"
          returnKeyType="search"
        />
        {query.length > 0 && (
          <Pressable
            onPress={() => onChangeQuery('')}
            style={({ pressed }) => [styles.clear, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Rensa sökningen"
          >
            <Text style={styles.clearText}>Rensa</Text>
          </Pressable>
        )}
      </View>

      {active && crisis && (
        <View style={styles.crisis}>
          <Text style={styles.crisisTitle} accessibilityRole="header">
            Akut hjälp
          </Text>
          <Text style={styles.crisisText}>Du behöver inte vara ensam med det här.</Text>
          <Pressable
            onPress={() => callHelpline(LINES.r112)}
            style={({ pressed }) => [styles.callButton, styles.call112, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Ring 112 – akut fara för liv"
          >
            <Text style={styles.call112Text}>Ring 112</Text>
            <Text style={styles.call112Sub}>Akut fara för liv</Text>
          </Pressable>
          <Pressable
            onPress={() => callHelpline(LINES.hjalplinjen)}
            style={({ pressed }) => [styles.callButton, styles.callLine, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Ring Hjälplinjen 90 390, dygnet runt"
          >
            <Text style={styles.callLineText}>Ring Hjälplinjen 90 390</Text>
            <Text style={styles.callLineSub}>{helplineLine(LINES.hjalplinjen)}</Text>
          </Pressable>
        </View>
      )}

      {active && shown.length === 0 && !crisis && <Text style={styles.empty}>{NO_HITS}</Text>}

      {active &&
        shown.map((e) => {
          const lock = lockedTier(e, tier);
          const kind = KIND_LABEL[e.kind];
          const label = e.line
            ? `Ring ${e.title}, ${e.text}`
            : `${e.title}, ${kind}${e.text ? `, ${e.text}` : ''}${lock ? ` – kräver ${TIER_LABEL[lock]}` : ''}`;
          return (
            <Pressable
              key={e.id}
              onPress={() => open(e)}
              style={({ pressed }) => [styles.hit, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={label}
            >
              {e.emoji ? <Text style={styles.hitEmoji}>{e.emoji}</Text> : null}
              <View style={styles.flex}>
                <Text style={styles.hitKind}>{e.line ? 'Stödlinje · Ring' : kind}</Text>
                <Text style={styles.hitTitle}>{e.title}</Text>
                {e.text ? (
                  <Text style={styles.hitText} numberOfLines={2}>
                    {e.text}
                  </Text>
                ) : null}
                {lock && <TierBadge tier={lock} />}
              </View>
              <Text style={styles.chevron}>{e.line ? '📞' : '›'}</Text>
            </Pressable>
          );
        })}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    wrap: { marginBottom: spacing.lg },
    flex: { flex: 1 },
    box: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 48,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.sm,
    },
    icon: { fontSize: 16, marginHorizontal: spacing.xs },
    input: { flex: 1, minHeight: 48, fontSize: 16, color: colors.text, paddingVertical: spacing.sm },
    clear: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.sm },
    clearText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
    pressed: { opacity: 0.7 },
    crisis: {
      marginTop: spacing.md,
      padding: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.dangerSoft,
      borderWidth: 1,
      borderColor: colors.dangerLine,
    },
    crisisTitle: { fontSize: 18, fontWeight: '800', color: colors.dangerText },
    crisisText: { fontSize: 15, color: colors.text, marginTop: 2, marginBottom: spacing.sm, lineHeight: 21 },
    callButton: { minHeight: 48, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: spacing.md, marginTop: spacing.sm },
    call112: { backgroundColor: colors.danger },
    call112Text: { color: colors.onDanger, fontSize: 17, fontWeight: '800' },
    call112Sub: { color: colors.onDanger, fontSize: 14, marginTop: 2 },
    callLine: { backgroundColor: colors.primary },
    callLineText: { color: colors.onPrimary, fontSize: 17, fontWeight: '800' },
    callLineSub: { color: colors.onPrimary, fontSize: 14, marginTop: 2 },
    empty: { fontSize: 15, color: colors.text, marginTop: spacing.md, lineHeight: 21 },
    hit: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 56,
      marginTop: spacing.sm,
      padding: 14,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    hitEmoji: { fontSize: 22, marginRight: spacing.sm },
    hitKind: { fontSize: 12, color: colors.muted, fontWeight: '600' },
    hitTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 1 },
    hitText: { fontSize: 13, color: colors.muted, marginTop: 2, lineHeight: 18 },
    chevron: { fontSize: 22, color: colors.muted, marginLeft: spacing.sm },
  });
