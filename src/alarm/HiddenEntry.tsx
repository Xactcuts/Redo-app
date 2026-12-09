import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { type Colors } from '../theme';
import { useStyles } from '../ThemeContext';

/** Hur länge rubriken ska hållas inne för att öppna bevakningscentralen (DEMO). */
export const HIDDEN_PRESS_MS = 2000;

/**
 * Rubriken i Inställningar. Ser ut som en vanlig rubrik, men att hålla inne den i 2 sekunder
 * öppnar bevakningscentralen i larmmodulens demo.
 */
export default function HiddenEntryTitle({ title, onOpen }: { title: string; onOpen: () => void }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable onLongPress={onOpen} delayLongPress={HIDDEN_PRESS_MS} accessibilityRole="header" testID="hidden-alarm-entry">
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
    </Pressable>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  title: { color: colors.text, fontWeight: '700', fontSize: 18 },
});
