import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import type { RootStackParamList } from '../../navigation/types';
import { type Colors, radius, signal, spacing } from '../../theme';
import { useStyles, useTheme } from '../../ThemeContext';
import { ALARM_SPECS } from '../alarmTexts';
import { buildingById } from '../buildings';
import { canAlarm } from '../roles';
import { SIMULATION_MS, isSafe, summarize } from '../simulation';
import { useAlarmState } from '../store';
import type { Person } from '../types';

type Props = StackScreenProps<RootStackParamList, 'Alarm Building'>;

/** Lägesbilden för en byggnad: påhittade mottagare, de som inte har svarat först. */
export default function AlarmBuildingScreen({ route }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { buildingId } = route.params;
  const { statuses, selfSafe, roleId } = useAlarmState();
  const status = statuses[buildingId];
  const building = buildingById(buildingId);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!status || now > status.deliverAt + SIMULATION_MS + 1000) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [status, now]);

  if (!building || !status || !canAlarm(roleId, buildingId)) {
    return (
      <View style={styles.screen}>
        <Text style={styles.empty}>Ingen lägesbild för den här byggnaden.</Text>
      </View>
    );
  }

  const elapsed = now - status.deliverAt;
  const meSafe = selfSafe[status.dispatchId] !== undefined;
  const sum = summarize(status.people, elapsed, meSafe);
  const spec = ALARM_SPECS[status.allClearAt ? 'allClear' : status.type];
  const order = (p: Person) => (isSafe(p, elapsed, meSafe) ? 1 : 0);
  const people = [...status.people].sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name, 'sv'));

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.scroll}
      data={people}
      keyExtractor={(p) => p.id}
      ListHeaderComponent={
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.title}>{building.name}</Text>
            <View style={[styles.tag, { backgroundColor: spec.centerColor }]}>
              <Text style={styles.tagText}>{spec.notificationTitle}</Text>
            </View>
          </View>
          {status.place ? <Text style={styles.meta}>{status.place}</Text> : null}
          <View style={styles.counts}>
            <Count n={sum.total} label="Mottagare" color={colors.text} styles={styles} />
            <Count n={sum.safe} label="I säkerhet" color={colors.success} styles={styles} />
            <Count n={sum.waiting} label="Har inte svarat" color={colors.dangerText} styles={styles} />
          </View>
          <Text style={styles.note}>Simulerad lägesbild med påhittade personer (DEMO).</Text>
        </View>
      }
      renderItem={({ item }) => {
        const safe = isSafe(item, elapsed, meSafe);
        return (
          <View style={styles.person} accessibilityLabel={`${item.name}: ${safe ? 'I säkerhet' : 'Har inte svarat'}`}>
            <Text style={[styles.name, item.self && styles.self]}>{item.name}</Text>
            <Text style={[styles.status, safe ? styles.safe : styles.waiting]}>{safe ? '✓ I säkerhet' : 'Har inte svarat'}</Text>
          </View>
        );
      }}
    />
  );
}

function Count({ n, label, color, styles }: { n: number; label: string; color: string; styles: ReturnType<typeof makeStyles> }) {
  return (
    <View style={styles.count}>
      <Text style={[styles.countN, { color }]}>{String(n)}</Text>
      <Text style={styles.countLabel}>{label}</Text>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    empty: { fontSize: 15, color: colors.muted, padding: spacing.lg },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    title: { fontSize: 20, fontWeight: '800', color: colors.text, flexShrink: 1 },
    tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, marginLeft: spacing.sm },
    tagText: { color: signal.onSignal, fontSize: 12, fontWeight: '800' },
    meta: { fontSize: 13, color: colors.muted, marginTop: 4 },
    note: { fontSize: 12, color: colors.muted, marginTop: spacing.md, fontStyle: 'italic' },
    counts: { flexDirection: 'row', marginTop: spacing.md },
    count: { flex: 1, alignItems: 'center' },
    countN: { fontSize: 28, fontWeight: '900', fontVariant: ['tabular-nums'] },
    countLabel: { fontSize: 12, color: colors.muted, textAlign: 'center' },
    person: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, paddingHorizontal: spacing.md, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
    name: { fontSize: 15, color: colors.text },
    self: { fontWeight: '800' },
    status: { fontSize: 13, fontWeight: '700' },
    safe: { color: colors.success },
    waiting: { color: colors.dangerText },
  });
