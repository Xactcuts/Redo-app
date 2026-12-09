import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import type { RootStackParamList } from '../../navigation/types';
import { type Colors, radius, signal, spacing } from '../../theme';
import { useStyles, useTheme } from '../../ThemeContext';
import { ALARM_SPECS, confirmText, resultText } from '../alarmTexts';
import { demoBackend } from '../backend';
import { BUILDINGS, buildingById, buildingNames, totalRecipients } from '../buildings';
import {
  cancelDemoAlarm,
  ensureNotificationPermission,
  fullScreenAllowed,
  openFullScreenSettings,
  sendDemoAlarm,
  type SendResult,
} from '../notifier';
import { ROLES, allowedBuildingIds, roleById } from '../roles';
import { SIMULATION_MS, summarize } from '../simulation';
import { clearLog, loadAlarmDemo, resetStatuses, setRole, toggleMembership, useAlarmState } from '../store';
import { ALARM_TYPES, DELAYS_S, type AlarmType, type DelayS } from '../types';

type Props = StackScreenProps<RootStackParamList, 'Alarm Center'>;

const DELIVERY_TEXT: Record<SendResult, string> = {
  notification: 'Lås gärna skärmen – notisen tänder den.',
  inApp: 'Den här telefonen kan inte visa notisen – larmskärmen öppnas direkt i appen.',
  noPermission: 'Appen får inte visa notiser – larmskärmen öppnas direkt i appen.',
};

const timeOf = (ms: number) => new Date(ms).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export default function AlarmCenterScreen({ navigation }: Props) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { roleId, membership, statuses, selfSafe, log } = useAlarmState();
  const [selected, setSelected] = useState<string[]>([]);
  const [type, setType] = useState<AlarmType>('shelter');
  const [place, setPlace] = useState('');
  const [message, setMessage] = useState('');
  const [delay, setDelay] = useState<DelayS>(0);
  const [result, setResult] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());

  const allowed = allowedBuildingIds(roleId);

  useEffect(() => {
    loadAlarmDemo();
  }, []);

  // Fråga om notiser direkt, så att frågan inte äter upp fördröjningen när larmet skickas.
  // Och kontrollera att larmet får tända skärmen (fullskärmslarm, Android 14+).
  const [fullScreen, setFullScreen] = useState(true);
  useEffect(() => {
    ensureNotificationPermission()
      .catch(() => false)
      .then(() => fullScreenAllowed())
      .then(setFullScreen);
  }, []);
  useEffect(() => navigation.addListener?.('focus', () => fullScreenAllowed().then(setFullScreen)), [navigation]);

  // Lägesbilden uppdateras två gånger i sekunden medan något larm pågår.
  const running = Object.values(statuses).some((s) => now < s.deliverAt + SIMULATION_MS + 1000);
  const hasStatuses = Object.keys(statuses).length > 0;
  useEffect(() => {
    if (!hasStatuses) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [hasStatuses, running]);

  // Byggnader utanför rollen kan inte vara valda.
  useEffect(() => {
    setSelected((s) => s.filter((id) => allowedBuildingIds(roleId).includes(id)));
  }, [roleId]);

  // Platser för de valda byggnaderna.
  const placeOptions = useMemo(() => {
    const multi = selected.length > 1;
    return selected.flatMap((id) => {
      const b = buildingById(id);
      return b ? b.places.map((p) => (multi ? `${b.name}: ${p}` : p)) : [];
    });
  }, [selected]);
  useEffect(() => {
    if (place && !placeOptions.includes(place)) setPlace('');
  }, [placeOptions, place]);

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const send = async () => {
    try {
      const receipt = demoBackend.send({
        roleId,
        buildingIds: selected,
        type,
        place: place || undefined,
        message: message.trim() || undefined,
        delayS: delay,
      });
      setNow(receipt.dispatch.sentAt);
      const phoneNames = buildingNames(receipt.phoneBuildingIds);
      let text = resultText(receipt.buildingNames, receipt.recipients, phoneNames, delay);
      if (receipt.dispatch.touchesPhone) {
        const d = receipt.dispatch;
        const alarm = { id: d.id, type: d.type, message: d.message, building: phoneNames, place: d.place, sentAt: d.sentAt, deliverAt: d.deliverAt };
        const r = await sendDemoAlarm(alarm, delay, () =>
          navigation.navigate('Alarm Demo', { id: d.id, type: d.type, message: d.message, building: phoneNames, place: d.place }),
        );
        text += ` ${DELIVERY_TEXT[r]}`;
      }
      setResult(text);
    } catch (e) {
      Alert.alert('Larmet skickades inte', (e as Error).message);
    }
  };

  const confirmSend = () => {
    if (selected.length === 0) return;
    Alert.alert(
      'Skicka DEMO-larm?',
      `${confirmText(type, buildingNames(selected), totalRecipients(selected))}\n\nDemo: inget skickas över nätet och ingen larmcentral kontaktas.`,
      [
        { text: 'Avbryt', style: 'cancel' },
        { text: 'Skicka larm', style: 'destructive', onPress: send },
      ],
    );
  };

  const endDemo = () => {
    cancelDemoAlarm();
    resetStatuses();
    setResult(null);
  };

  const visibleStatuses = Object.values(statuses)
    .filter((s) => allowed.includes(s.buildingId))
    .sort((a, b) => b.deliverAt - a.deliverAt);
  const visibleLog = log.filter((l) => l.buildingIds.some((id) => allowed.includes(id)));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Bevakningscentral – DEMO</Text>
        <Text style={styles.bannerText}>
          Demonstration av en larmmodul. Mottagarna är simulerade. Inget skickas över nätet, och ingen larmcentral eller 112 kontaktas.
        </Text>
      </View>

      {!fullScreen && (
        <View style={styles.warn}>
          <Text style={styles.warnTitle}>Larmet kan inte tända skärmen</Text>
          <Text style={styles.warnText}>
            Telefonen tillåter inte fullskärmslarm för appen. Då syns notisen först när skärmen tänds. Tillåt det i inställningen och kom sedan tillbaka hit.
          </Text>
          <Pressable
            onPress={openFullScreenSettings}
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Tillåt fullskärmslarm"
          >
            <Text style={styles.secondaryText}>Tillåt fullskärmslarm</Text>
          </Pressable>
        </View>
      )}

      {/* ---- Roll ---- */}
      <Text style={styles.section}>Din roll</Text>
      <View style={styles.segment} accessibilityRole="tablist">
        {ROLES.map((r) => (
          <Pressable
            key={r.id}
            onPress={() => setRole(r.id)}
            style={[styles.segmentItem, roleId === r.id && styles.segmentOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: roleId === r.id }}
            accessibilityLabel={r.title}
          >
            <Text style={[styles.segmentText, roleId === r.id && styles.segmentTextOn]}>{r.title}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.meta}>
        {roleById(roleId).buildingIds === 'all' ? 'Ser och kan larma alla byggnader.' : `Ser och kan larma bara ${buildingNames(allowed)}.`}
      </Text>

      {/* ---- Den här telefonen ---- */}
      <Text style={styles.section}>Den här telefonen</Text>
      <View style={styles.card}>
        <Text style={styles.member} accessibilityLabel="Telefonens tillhörighet">
          {membership.length > 0 ? `Den här telefonen tillhör: ${buildingNames(membership)}` : 'Den här telefonen tillhör ingen byggnad'}
        </Text>
        <Text style={styles.meta}>Larm till de här byggnaderna visas på telefonen. Valet sparas i telefonen.</Text>
        <View style={styles.chips}>
          {BUILDINGS.map((b) => {
            const on = membership.includes(b.id);
            return (
              <Pressable
                key={b.id}
                onPress={() => toggleMembership(b.id)}
                style={[styles.chip, on && styles.chipOn]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`Telefonen tillhör ${b.name}`}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{`${on ? '✓ ' : ''}${b.name}`}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* ---- Skicka larm ---- */}
      <Text style={styles.section}>Skicka larm</Text>
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.label}>Byggnader</Text>
          <Pressable onPress={() => setSelected(allowed)} accessibilityRole="button" accessibilityLabel="Välj alla i rollen">
            <Text style={styles.linkSmall}>Välj alla i rollen</Text>
          </Pressable>
        </View>
        {BUILDINGS.map((b) => {
          const ok = allowed.includes(b.id);
          const on = selected.includes(b.id);
          return (
            <Pressable
              key={b.id}
              onPress={() => ok && toggle(b.id)}
              disabled={!ok}
              style={[styles.building, !ok && styles.locked]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on, disabled: !ok }}
              accessibilityLabel={`Larma ${b.name}`}
            >
              <View style={[styles.box, on && styles.boxOn]}>{on && <Text style={styles.tick}>✓</Text>}</View>
              <View style={styles.flex}>
                <Text style={styles.buildingName}>{b.name}</Text>
                <Text style={styles.meta}>{ok ? `${b.recipients} mottagare` : '🔒 Inte i din roll'}</Text>
              </View>
            </Pressable>
          );
        })}

        <Text style={[styles.label, styles.spaced]}>Larmtyp</Text>
        <View style={styles.chips}>
          {ALARM_TYPES.map((t) => (
            <Pressable
              key={t}
              onPress={() => setType(t)}
              style={[styles.chip, type === t && { backgroundColor: ALARM_SPECS[t].centerColor, borderColor: ALARM_SPECS[t].centerColor }]}
              accessibilityRole="radio"
              accessibilityState={{ selected: type === t }}
              accessibilityLabel={ALARM_SPECS[t].label}
            >
              <Text style={[styles.chipText, type === t && styles.chipTextSignal]}>{ALARM_SPECS[t].label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, styles.spaced]}>Plats</Text>
        {selected.length === 0 ? (
          <Text style={styles.meta}>Välj byggnad först.</Text>
        ) : (
          <View style={styles.chips}>
            {['', ...placeOptions].map((p) => (
              <Pressable
                key={p || 'all'}
                onPress={() => setPlace(p)}
                style={[styles.chip, place === p && styles.chipOn]}
                accessibilityRole="radio"
                accessibilityState={{ selected: place === p }}
                accessibilityLabel={`Plats ${p || 'Hela byggnaden'}`}
              >
                <Text style={[styles.chipText, place === p && styles.chipTextOn]}>{p || 'Hela byggnaden'}</Text>
              </Pressable>
            ))}
          </View>
        )}

        <Text style={[styles.label, styles.spaced]}>Meddelande (valfritt)</Text>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="T.ex. Stanna i klassrummen"
          placeholderTextColor={colors.muted}
          style={styles.input}
          maxLength={120}
          accessibilityLabel="Meddelande"
        />

        <Text style={[styles.label, styles.spaced]}>Fördröjning</Text>
        <View style={styles.delays}>
          {DELAYS_S.map((d) => (
            <Pressable
              key={d}
              onPress={() => setDelay(d)}
              style={[styles.delay, delay === d && styles.delayOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: delay === d }}
            >
              <Text style={[styles.delayText, delay === d && styles.delayTextOn]}>{d === 0 ? 'Direkt' : `${d} s`}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={confirmSend}
          disabled={selected.length === 0}
          style={({ pressed }) => [styles.send, (pressed || selected.length === 0) && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Skicka larm"
          accessibilityState={{ disabled: selected.length === 0 }}
        >
          <Text style={styles.sendText}>
            {selected.length === 0 ? 'Välj minst en byggnad' : `Skicka larm – ${totalRecipients(selected)} mottagare`}
          </Text>
        </Pressable>
        {result && <Text style={styles.result}>{result}</Text>}
      </View>

      {/* ---- Lägesbild ---- */}
      <View style={styles.rowBetween}>
        <Text style={styles.section}>Lägesbild</Text>
        {visibleStatuses.length > 0 && (
          <Pressable onPress={endDemo} accessibilityRole="button" accessibilityLabel="Avsluta demolarmen">
            <Text style={styles.reset}>Avsluta</Text>
          </Pressable>
        )}
      </View>
      {visibleStatuses.length === 0 ? (
        <Text style={styles.meta}>Inga larm pågår.</Text>
      ) : (
        visibleStatuses.map((s) => {
          const b = buildingById(s.buildingId)!;
          const elapsed = now - s.deliverAt;
          const sum = summarize(s.people, elapsed, selfSafe[s.dispatchId] !== undefined);
          const spec = ALARM_SPECS[s.allClearAt ? 'allClear' : s.type];
          return (
            <Pressable
              key={s.buildingId}
              onPress={() => navigation.navigate('Alarm Building', { buildingId: s.buildingId })}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`Lägesbild ${b.name}`}
            >
              <View style={styles.rowBetween}>
                <Text style={styles.buildingName}>{b.name}</Text>
                <View style={[styles.tag, { backgroundColor: spec.centerColor }]}>
                  <Text style={styles.tagText}>{spec.notificationTitle}</Text>
                </View>
              </View>
              {s.place ? <Text style={styles.meta}>{s.place}</Text> : null}
              {elapsed < 0 ? (
                <Text style={styles.meta}>{`Larmet når mottagarna om ${Math.ceil(-elapsed / 1000)} s …`}</Text>
              ) : sum.total > 0 ? (
                <>
                  <View style={styles.counts}>
                    <Count n={sum.total} label="Mottagare" color={colors.text} />
                    <Count n={sum.safe} label="I säkerhet" color={colors.success} />
                    <Count n={sum.waiting} label="Har inte svarat" color={colors.dangerText} />
                  </View>
                  <View style={styles.meter}>
                    <View style={[styles.meterFill, { width: `${(sum.safe / sum.total) * 100}%` }]} />
                  </View>
                </>
              ) : null}
              <Text style={styles.linkSmall}>Visa personer ›</Text>
            </Pressable>
          );
        })
      )}

      {/* ---- Logg ---- */}
      <View style={styles.rowBetween}>
        <Text style={styles.section}>Logg</Text>
        {visibleLog.length > 0 && (
          <Pressable onPress={clearLog} accessibilityRole="button" accessibilityLabel="Rensa loggen">
            <Text style={styles.reset}>Rensa</Text>
          </Pressable>
        )}
      </View>
      {visibleLog.length === 0 ? (
        <Text style={styles.meta}>Inga larm skickade än.</Text>
      ) : (
        <View style={styles.card}>
          {visibleLog.map((l, i) => (
            <View key={l.id} style={[styles.logRow, i > 0 && styles.divider]}>
              <Text style={styles.logTitle}>{`${timeOf(l.sentAt)} · ${ALARM_SPECS[l.type].notificationTitle}`}</Text>
              <Text style={styles.logText}>{`${buildingNames(l.buildingIds)}${l.place ? ` – ${l.place}` : ''} · ${l.recipients} mottagare`}</Text>
              <Text style={styles.meta}>{`${l.roleTitle}${l.touchesPhone ? ' · berörde den här telefonen' : ''}`}</Text>
            </View>
          ))}
        </View>
      )}
      <Text style={styles.note}>Simulerade mottagare och påhittade personer. Loggen sparas bara i den här telefonen.</Text>
    </ScrollView>
  );
}

function Count({ n, label, color }: { n: number; label: string; color: string }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.count}>
      <Text style={[styles.countN, { color }]}>{String(n)}</Text>
      <Text style={styles.countLabel}>{label}</Text>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.6 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    banner: { backgroundColor: colors.accentSoft, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: spacing.md },
    bannerTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
    bannerText: { fontSize: 13, color: colors.text, marginTop: 4, lineHeight: 19 },
    warn: { backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md },
    warnTitle: { fontSize: 15, fontWeight: '800', color: colors.dangerText },
    warnText: { fontSize: 13, color: colors.text, marginTop: 4, lineHeight: 19 },
    section: { fontSize: 13, fontWeight: '700', color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.lg, marginBottom: spacing.sm },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm },
    segment: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: 4 },
    segmentItem: { flex: 1, paddingVertical: 10, paddingHorizontal: 6, borderRadius: radius.sm, alignItems: 'center' },
    segmentOn: { backgroundColor: colors.primary },
    segmentText: { fontSize: 13, fontWeight: '700', color: colors.primary, textAlign: 'center' },
    segmentTextOn: { color: colors.onPrimary },
    member: { fontSize: 16, fontWeight: '800', color: colors.text },
    meta: { fontSize: 13, color: colors.muted, marginTop: 4, lineHeight: 18 },
    note: { fontSize: 12, color: colors.muted, marginTop: spacing.md, fontStyle: 'italic' },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.sm },
    chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
    chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { fontSize: 14, fontWeight: '600', color: colors.text },
    chipTextOn: { color: colors.onPrimary },
    chipTextSignal: { color: signal.onSignal },
    rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    label: { fontSize: 15, fontWeight: '800', color: colors.text },
    spaced: { marginTop: spacing.lg },
    linkSmall: { fontSize: 14, fontWeight: '700', color: colors.primary, marginTop: spacing.sm },
    building: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border, marginTop: 4 },
    locked: { opacity: 0.55 },
    box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
    boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
    tick: { color: colors.onPrimary, fontWeight: '900', fontSize: 14 },
    buildingName: { fontSize: 16, fontWeight: '700', color: colors.text, flexShrink: 1 },
    input: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, fontSize: 16, color: colors.text, marginTop: spacing.sm },
    delays: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
    delay: { flex: 1, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center', backgroundColor: colors.primarySoft },
    delayOn: { backgroundColor: colors.primary },
    delayText: { fontSize: 15, fontWeight: '700', color: colors.primary },
    delayTextOn: { color: colors.onPrimary },
    send: { backgroundColor: colors.danger, borderRadius: radius.lg, paddingVertical: 18, alignItems: 'center', marginTop: spacing.lg },
    sendText: { color: colors.onDanger, fontSize: 17, fontWeight: '800' },
    result: { fontSize: 14, color: colors.text, marginTop: spacing.md, lineHeight: 20 },
    reset: { color: colors.dangerText, fontWeight: '700', marginTop: spacing.lg, marginBottom: spacing.sm },
    tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, marginLeft: spacing.sm },
    tagText: { color: signal.onSignal, fontSize: 12, fontWeight: '800' },
    counts: { flexDirection: 'row', marginTop: spacing.md },
    count: { flex: 1, alignItems: 'center' },
    countN: { fontSize: 26, fontWeight: '900', fontVariant: ['tabular-nums'] },
    countLabel: { fontSize: 12, color: colors.muted, textAlign: 'center' },
    meter: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceAlt, marginTop: spacing.sm, overflow: 'hidden' },
    meterFill: { height: 6, backgroundColor: colors.successBg },
    logRow: { paddingVertical: 10 },
    divider: { borderTopWidth: 1, borderTopColor: colors.border },
    logTitle: { fontSize: 14, fontWeight: '800', color: colors.text },
    logText: { fontSize: 14, color: colors.text, marginTop: 2 },
    secondary: { backgroundColor: colors.primarySoft, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.md },
    secondaryText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  });
