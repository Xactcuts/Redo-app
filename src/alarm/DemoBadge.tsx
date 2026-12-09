import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DEMO_LABEL } from './alarmTexts';

/** Rubrikradens högra hörn i bevakningscentralen. */
export function DemoHeaderBadge() {
  return <DemoBadge inline />;
}

/** "DEMO" i hörnet – visas på alla skärmar i larmmodulen så att den aldrig tas för ett riktigt larm. */
export default function DemoBadge({ dark = false, top = 8, inline = false }: { dark?: boolean; top?: number; inline?: boolean }) {
  return (
    <View style={[styles.badge, inline ? styles.inline : { top }, dark && styles.dark]} pointerEvents="none" accessibilityLabel="Demo – inget riktigt larm">
      <Text style={[styles.text, dark && styles.textDark]}>{DEMO_LABEL}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    right: 8,
    zIndex: 10,
    backgroundColor: '#FFD400',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: '#000',
  },
  inline: { position: 'relative', right: 0, marginRight: 12 },
  dark: { backgroundColor: '#3A3300', borderColor: '#8A7A00' },
  text: { fontSize: 14, fontWeight: '900', letterSpacing: 2, color: '#000' },
  textDark: { color: '#D9C64A' },
});
