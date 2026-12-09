import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { POLICY, PRIVACY_VERSION } from '../data/privacyPolicy';
import { type Colors, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

export default function PrivacyPolicyScreen() {
  const styles = useStyles(makeStyles);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Text style={styles.title}>Integritetspolicy</Text>
      <Text style={styles.meta}>{`Version ${PRIVACY_VERSION}`}</Text>
      {POLICY.map((s) => (
        <React.Fragment key={s.title}>
          <Text style={styles.heading}>{s.title}</Text>
          {s.body.map((p) => (
            <Text key={p} style={styles.paragraph}>{p}</Text>
          ))}
        </React.Fragment>
      ))}
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  meta: { fontSize: 13, color: colors.muted, marginTop: 4 },
  heading: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: spacing.lg },
  paragraph: { fontSize: 15, color: colors.text, lineHeight: 23, marginTop: spacing.sm },
});
