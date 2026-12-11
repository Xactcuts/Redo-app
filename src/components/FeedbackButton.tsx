import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { FEEDBACK_BUTTON, FEEDBACK_EMAIL, feedbackMailUrl } from '../data/feedback';
import { fonts, radius, spacing, type Colors } from '../theme';
import { useStyles } from '../ThemeContext';

/**
 * "Saknar du något? Tipsa oss" – öppnar användarens mejlapp med ämne, appversion och plattform
 * ifyllda. Finns ingen mejlapp visas adressen och en knapp för att kopiera den. Inget skickas av appen.
 */
export default function FeedbackButton() {
  const styles = useStyles(makeStyles);
  const [noMailApp, setNoMailApp] = useState(false);
  const [copied, setCopied] = useState(false);

  const open = async () => {
    try {
      await Linking.openURL(feedbackMailUrl());
      setNoMailApp(false);
    } catch {
      setNoMailApp(true);
    }
  };

  const copy = () => {
    Clipboard.setString(FEEDBACK_EMAIL);
    setCopied(true);
  };

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={open}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityHint="Öppnar din mejlapp"
      >
        <Text style={styles.buttonText}>{`💡 ${FEEDBACK_BUTTON}`}</Text>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      {noMailApp && (
        <View style={styles.fallback} accessibilityLiveRegion="polite">
          <Text style={styles.fallbackText}>Det finns ingen mejlapp på telefonen. Skriv gärna till oss på:</Text>
          <Text style={styles.address} selectable>
            {FEEDBACK_EMAIL}
          </Text>
          <Pressable
            onPress={copy}
            style={({ pressed }) => [styles.copy, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Kopiera adressen"
          >
            <Text style={styles.copyText}>Kopiera adressen</Text>
          </Pressable>
          {copied && <Text style={styles.copied}>Adressen är kopierad.</Text>}
        </View>
      )}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    wrap: { marginBottom: spacing.md },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: 14,
      paddingHorizontal: spacing.lg,
    },
    buttonText: { flex: 1, fontFamily: fonts.headingSoft, fontSize: 18, color: colors.text },
    chevron: { fontSize: 22, color: colors.muted, marginLeft: spacing.sm },
    pressed: { opacity: 0.7 },
    fallback: { backgroundColor: colors.infoSoft, borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.sm },
    fallbackText: { fontSize: 14, color: colors.text, lineHeight: 20 },
    address: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: spacing.sm },
    copy: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center', marginTop: spacing.md },
    copyText: { color: colors.onPrimary, fontSize: 15, fontWeight: '700' },
    copied: { fontSize: 13, color: colors.muted, marginTop: spacing.sm, textAlign: 'center' },
  });
