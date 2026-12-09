import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import CrisisContent from '../components/CrisisContent';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Crisis Resources'>;

export default function CrisisResourcesScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <CrisisContent
        onOpenPlan={() => navigation.navigate('Vulnerability', { tab: 'plan' })}
        onBreathing={() => navigation.navigate('Self-Help Exercises', { exercise: 'breathing' })}
        onSelfHarm={() => navigation.navigate('Self-Harm')}
        onHelpOthers={() => navigation.navigate('Crisis Management')}
      />
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
});
