import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { brand, type Colors } from '../theme';
import { useStyles } from '../ThemeContext';

export const APP_NAME = 'REDO';
export const TAGLINE = 'Stöd och beredskap – när det behövs';

// Skölden (variant C) från assets/brand/redo-skold.svg, viewBox 128×148. R:et är konturer, så märket
// beror inte på något typsnitt. Färgerna är fasta (brand) och samma i båda teman.
const SHIELD_PATH = 'M64 4 L120 22 V72 C120 108 94 132 64 144 C34 132 8 108 8 72 V22 Z';
const LETTER_PATH =
  'M42.26 98V46H64.66Q70.46 46 74.8 48.11Q79.15 50.22 81.57 54.18Q84 58.14 84 63.66Q84 69.24 81.52 73.08Q79.04 76.92 74.57 78.88Q70.11 80.83 64.17 80.83H50.77V69.87H61.31Q63.83 69.87 65.61 69.24Q67.39 68.61 68.33 67.25Q69.27 65.89 69.27 63.66Q69.27 61.43 68.33 60.03Q67.39 58.63 65.61 57.97Q63.83 57.31 61.31 57.31H56.36V98ZM70.39 98 57.68 74.13H72.69L85.74 98Z';

/** REDO:s märke: en petrolfärgad sköld med ett gult R. size är höjden; bredden blir size × 128/148. */
export function RedoMark({ size = 44 }: { size?: number }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={(size * 128) / 148} height={size} viewBox="0 0 128 148">
        <Path d={SHIELD_PATH} fill={brand.shield} />
        <Path d={LETTER_PATH} fill={brand.letter} />
      </Svg>
    </View>
  );
}

/** Märke, namn och undertext – högst upp på startsidan. */
export default function RedoLogo({ tagline = true }: { tagline?: boolean }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.row} accessibilityRole="header" accessibilityLabel={`${APP_NAME}. ${TAGLINE}`}>
      <RedoMark />
      <View style={styles.texts}>
        <Text style={styles.name}>{APP_NAME}</Text>
        {tagline && <Text style={styles.tagline}>{TAGLINE}</Text>}
      </View>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
    texts: { marginLeft: 12, flexShrink: 1 },
    name: { fontSize: 24, fontWeight: '900', letterSpacing: 5, color: colors.text },
    tagline: { fontSize: 12, color: colors.muted, marginTop: 1 },
  });
