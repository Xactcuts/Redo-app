import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import Clipboard from '@react-native-clipboard/clipboard';
import { useAuth } from '../auth/AuthContext';
import { smsUrl } from '../components/CrisisContent';
import { callHelpline } from '../components/HelplineList';
import { DroneLightIcon, DroneSizeIcon, DroneTypeIcon } from '../components/drone/DroneIcons';
import FlightPathMap, { type FlightPathMapHandle } from '../components/drone/FlightPathMap';
import { clearSharedReport, shareReport } from '../reports/share';
import {
  BEHAVIOURS,
  buildDroneReport,
  CHECK_FIRST,
  COPIED_FOR_POLICE,
  deleteFromDroneLog,
  DIRECTIONS,
  DRONE_LIGHTS,
  DRONE_SIZES,
  DRONE_TYPES,
  DURATIONS,
  EMERGENCY,
  EMPTY_INPUT,
  formatDate,
  formatTime,
  HEIGHTS,
  LFV_DRONE_MAP_URL,
  loadDroneLog,
  MAX_PATH_POINTS,
  pathLines,
  REPORT_EMAIL_SUBJECT,
  type PathPoint,
  POLICE_NON_URGENT,
  POLICE_NON_URGENT_HINT,
  POLICE_TIP_URL,
  PROTECTED_WARNING,
  saveToDroneLog,
  SOUNDS,
  type DroneLogEntry,
  type DroneReportInput,
} from '../data/droneReport';
import type { RootStackParamList } from '../navigation/types';
import { COAST_GUARD_EMAIL, COAST_GUARD_LC, COAST_GUARD_LC_NOTE, COAST_GUARD_LC_TEL, coastGuardMailto, SEA_INTRO, SEA_TOPICS, SEA_URGENT } from '../data/seaReport';
import {
  RECRUIT_ACTIONS,
  RECRUIT_INTRO,
  RECRUIT_RELATIVES,
  RECRUIT_SIGNS,
  RECRUIT_STEPS,
  RECRUIT_URGENT,
  SAPO_PHONE,
  SAPO_PHONE_NOTE,
  SAPO_PHONE_TEL,
  SAPO_TIP_NOTE,
  SAPO_TIP_URL,
} from '../data/recruitment';
import { type Colors, fonts, radius, spacing } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';
import { formatDecimal, formatPositionNote, formatSweref, usePosition, type Position } from '../utils/location';

type Props = StackScreenProps<RootStackParamList, 'Report Deviation'>;
type Tab = 'drone' | 'sea' | 'recruit';

const TABS: { id: Tab; label: string }[] = [
  { id: 'drone', label: 'Drönare' },
  { id: 'sea', label: 'Till sjöss' },
  { id: 'recruit', label: 'Värvning' },
];
const STEPS = ['Vilken typ?', 'Hur stor?', 'Lampor?', 'Detaljer', 'Flygväg', 'Skicka rapport'];
const PATH_STEP = 4;
const SEND_STEP = 5;
const STEP_HINTS = [
  'Tryck på den som liknar mest',
  'Ungefär, jämfört med något du känner igen',
  'Välj det som stämmer bäst',
  'Tid och position fylls i automatiskt',
  'Tryck på kartan där drönaren flög, i den ordning den flög. Du kan hoppa över steget.',
  'Rapporten är klar. Du väljer själv vart den ska.',
];

/**
 * Rapportera det som avviker (ALWAYS_FREE): Drönare, Till sjöss (Kustbevakningen) och Värvning (Säkerhetspolisen).
 * Appen skickar aldrig något själv – knapparna öppnar telefon, sms, mejl eller webbläsare, och Ring frågar först.
 */
export default function ReportDeviationScreen({ route }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'drone');
  // Sidan rullar inte medan fingret är på kartan i steget Flygväg.
  const [scrollLocked, setScrollLocked] = useState(false);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" scrollEnabled={!scrollLocked}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setTab(t.id)}
            style={[styles.tab, tab === t.id && styles.tabOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t.id }}
          >
            <Text style={[styles.tabText, tab === t.id && styles.tabTextOn]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>
      {tab === 'drone' && <DroneTab onMapTouch={setScrollLocked} />}
      {tab === 'sea' && <SeaTab />}
      {tab === 'recruit' && <RecruitTab />}
    </ScrollView>
  );
}

/** Drönarobservation med flygväg på karta. Positionen hämtas bara när den här fliken visas. */
function DroneTab({ onMapTouch }: { onMapTouch: (touching: boolean) => void }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const { user } = useAuth();
  const uid = user?.uid ?? null;

  const [step, setStep] = useState(0);
  const [input, setInput] = useState<DroneReportInput>(EMPTY_INPUT);
  const [at, setAt] = useState(() => new Date());
  const { state: posState, refresh } = usePosition(true);
  const position: Position | null =
    posState.status === 'ok' ? posState.position : posState.status === 'idle' ? null : posState.last ?? null;

  const [notice, setNotice] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [log, setLog] = useState<DroneLogEntry[]>([]);
  const mapRef = useRef<FlightPathMapHandle>(null);
  const [mapFailed, setMapFailed] = useState(false);
  /** Kartbilden (fil i appens cache). Tas när användaren går vidare från Flygväg och raderas med rapporten. */
  const [mapImage, setMapImage] = useState<string | null>(null);
  const path = input.path ?? [];

  useEffect(
    () => () => {
      clearSharedReport();
    },
    [],
  );

  useEffect(() => {
    let alive = true;
    loadDroneLog(uid).then((l) => alive && setLog(l));
    return () => {
      alive = false;
    };
  }, [uid]);

  const report = useMemo(() => buildDroneReport(input, position, at), [input, position, at]);
  const set = useCallback(<K extends keyof DroneReportInput>(k: K, v: DroneReportInput[K]) => setInput((i) => ({ ...i, [k]: v })), []);
  const toggleBehaviour = (b: DroneReportInput['behaviours'][number]) =>
    setInput((i) => ({ ...i, behaviours: i.behaviours.includes(b) ? i.behaviours.filter((x) => x !== b) : [...i.behaviours, b] }));

  const addPoint = (p: PathPoint) =>
    setInput((i) => {
      const prev = i.path ?? [];
      return prev.length >= MAX_PATH_POINTS ? i : { ...i, path: [...prev, p] };
    });
  const undoPoint = () => setInput((i) => ({ ...i, path: (i.path ?? []).slice(0, -1) }));
  const clearPath = () => setInput((i) => ({ ...i, path: [] }));

  const next = async () => {
    setNotice(null);
    if (step === PATH_STEP) {
      // Kartbilden tas bara när det finns en flygväg att visa.
      setMapImage(path.length && !mapFailed ? ((await mapRef.current?.snapshot()) ?? null) : null);
    }
    setStep((s) => s + 1);
  };

  const restart = () => {
    clearSharedReport();
    setMapImage(null);
    setMapFailed(false);
    setInput(EMPTY_INPUT);
    setAt(new Date());
    setStep(0);
    setSent(false);
    setNotice(null);
  };

  // ---- Knapparna i steg 5. Inget händer förrän användaren trycker. ----
  const copy = () => {
    Clipboard.setString(report);
    setNotice('Rapporten är kopierad.');
    setSent(true);
  };
  const share = async () => {
    await shareReport({ subject: REPORT_EMAIL_SUBJECT, text: report, imageUri: mapImage, email: false }).catch(() => {});
    setSent(true);
  };
  const email = async () => {
    const ok = await shareReport({ subject: REPORT_EMAIL_SUBJECT, text: report, imageUri: mapImage, email: true }).catch(() => false);
    if (!ok) setNotice('Ingen mejlapp hittades. Kopiera rapporten och klistra in den i ett mejl.');
    setSent(true);
  };
  const sms = () => {
    Linking.openURL(smsUrl('', report)).catch(() => {});
    setSent(true);
  };
  const tipPolice = () => {
    Clipboard.setString(report);
    setNotice(COPIED_FOR_POLICE);
    Linking.openURL(POLICE_TIP_URL).catch(() => {});
    setSent(true);
  };
  const save = async () => {
    setLog(await saveToDroneLog(uid, report));
    restart();
    setNotice('Rapporten är sparad i loggen på telefonen.');
  };
  const discard = () => {
    restart();
    setNotice('Rapporten är raderad.');
  };
  const removeEntry = async (id: string) => setLog(await deleteFromDroneLog(uid, id));

  return (
    <>
      <View style={styles.progress} accessibilityLabel={`Steg ${step + 1} av ${STEPS.length}`}>
        {STEPS.map((s, i) => (
          <View key={s} style={[styles.bar, i <= step && styles.barOn]} />
        ))}
      </View>
      <Text style={styles.stepNo}>{`Steg ${step + 1} av ${STEPS.length}`}</Text>
      <Text style={styles.title} accessibilityRole="header">
        {STEPS[step]}
      </Text>
      <Text style={styles.hint}>{STEP_HINTS[step]}</Text>

      {step === 0 && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{CHECK_FIRST.title}</Text>
            <Text style={styles.cardText}>{CHECK_FIRST.text}</Text>
            <Pressable onPress={() => Linking.openURL(LFV_DRONE_MAP_URL).catch(() => {})} style={styles.link} accessibilityRole="link">
              <Text style={styles.linkText}>{`${CHECK_FIRST.link} ↗`}</Text>
            </Pressable>
          </View>
          <View style={styles.grid}>
            {DRONE_TYPES.map((o) => {
              const on = input.type === o.id;
              return (
                <Tile key={o.id} label={o.label} sub={o.sub} on={on} cols={3} onPress={() => set('type', o.id)}>
                  <DroneTypeIcon type={o.id} color={on ? colors.accentText : colors.text} />
                </Tile>
              );
            })}
          </View>
          <View style={styles.warning}>
            <Text style={styles.warningTitle}>{`! ${PROTECTED_WARNING.title}`}</Text>
            <Text style={styles.warningText}>{PROTECTED_WARNING.text}</Text>
          </View>
        </>
      )}

      {step === 1 && (
        <View style={styles.grid}>
          {DRONE_SIZES.map((o) => {
            const on = input.size === o.id;
            return (
              <Tile key={o.id} label={o.label} sub={o.sub} on={on} cols={2} onPress={() => set('size', o.id)}>
                <DroneSizeIcon storlek={o.id} color={on ? colors.accentText : colors.text} size={64} />
              </Tile>
            );
          })}
        </View>
      )}

      {step === 2 && (
        <View style={styles.grid}>
          {DRONE_LIGHTS.map((o) => (
            <Tile key={o.id} label={o.label} sub={o.sub} on={input.lights === o.id} cols={2} onPress={() => set('lights', o.id)}>
              <DroneLightIcon lights={o.id} size={64} />
            </Tile>
          ))}
        </View>
      )}

      {step === 3 && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Fylls i automatiskt</Text>
            <Row label="Datum" value={formatDate(at)} />
            <Row label="Klockslag" value={formatTime(at)} />
            {position ? (
              <>
                <Row label="WGS 84" value={`${formatDecimal(position.latitude, position.longitude)} · ${formatPositionNote(position)}`} />
                <Row label="SWEREF 99 TM" value={formatSweref(position.latitude, position.longitude)} />
              </>
            ) : (
              <Text style={styles.cardText}>
                {posState.status === 'error' ? posState.message : 'Hämtar din position …'}
              </Text>
            )}
            <Pressable onPress={refresh} style={styles.link} accessibilityRole="button">
              <Text style={styles.linkText}>Uppdatera position</Text>
            </Pressable>
          </View>

          <Chips title="Hur länge syntes den?" options={DURATIONS} value={input.duration} onChange={(v) => set('duration', v)} />
          <Chips title="Ungefärlig höjd" options={HEIGHTS} value={input.height} onChange={(v) => set('height', v)} />
          <Chips title="Flygriktning – mot" options={DIRECTIONS} value={input.direction} onChange={(v) => set('direction', v)} />

          <Text style={styles.label}>Antal</Text>
          <View style={styles.counter}>
            <Pressable onPress={() => set('count', Math.max(1, input.count - 1))} style={styles.countBtn} accessibilityRole="button" accessibilityLabel="Färre">
              <Text style={styles.countBtnText}>−</Text>
            </Pressable>
            <Text style={styles.count} accessibilityLabel={`Antal ${input.count}`}>{`${input.count}`}</Text>
            <Pressable onPress={() => set('count', Math.min(99, input.count + 1))} style={styles.countBtn} accessibilityRole="button" accessibilityLabel="Fler">
              <Text style={styles.countBtnText}>+</Text>
            </Pressable>
          </View>

          <Chips title="Ljud" options={SOUNDS} value={input.sound} onChange={(v) => set('sound', v)} />
          <Chips title="Vad gjorde den?" options={BEHAVIOURS} multi={input.behaviours} onToggle={toggleBehaviour} />

          <Text style={styles.label}>Vad jag såg</Text>
          <TextInput
            value={input.seen}
            onChangeText={(t) => set('seen', t)}
            placeholder="Beskriv drönaren med egna ord"
            placeholderTextColor={colors.muted}
            style={styles.input}
            multiline
            accessibilityLabel="Vad jag såg"
          />
        </>
      )}

      {step === PATH_STEP && (
        <>
          <View
            style={styles.mapBox}
            onTouchStart={() => onMapTouch(true)}
            onTouchEnd={() => onMapTouch(false)}
            onTouchCancel={() => onMapTouch(false)}
          >
            {mapFailed ? (
              <View style={styles.mapOffline}>
                <Text style={styles.cardTitle}>Kartan kräver uppkoppling</Text>
                <Text style={styles.cardText}>Hoppa över steget, eller beskriv flygvägen under "Vad jag såg" i förra steget.</Text>
              </View>
            ) : (
              <FlightPathMap ref={mapRef} path={path} position={position} onAdd={addPoint} onFail={() => setMapFailed(true)} />
            )}
          </View>
          <View style={styles.card}>
            {path.length ? (
              <>
                <Text style={styles.pointNo}>{`Punkt ${path.length}${path.length >= MAX_PATH_POINTS ? ' (högst ' + MAX_PATH_POINTS + ')' : ''}`}</Text>
                <Text style={styles.cardText} selectable>
                  {pathLines(path)[path.length - 1].replace(/^\d+\. /, '').replace(' · ', '\n')}
                </Text>
              </>
            ) : (
              <Text style={styles.cardText}>Inga punkter än. Börja där du först såg drönaren.</Text>
            )}
            {position && path.length < MAX_PATH_POINTS && (
              <Pressable onPress={() => addPoint({ latitude: position.latitude, longitude: position.longitude })} style={styles.link} accessibilityRole="button">
                <Text style={styles.linkText}>Lägg till min position som punkt</Text>
              </Pressable>
            )}
            {path.length > 0 && (
              <View style={styles.pathActions}>
                <Pressable onPress={undoPoint} style={styles.link} accessibilityRole="button">
                  <Text style={styles.linkText}>Ångra senaste punkten</Text>
                </Pressable>
                <Pressable onPress={clearPath} style={styles.link} accessibilityRole="button">
                  <Text style={styles.linkText}>Rensa</Text>
                </Pressable>
              </View>
            )}
          </View>
          <Text style={styles.small}>Kartan hämtas från OpenFreeMap och ser vilket område som visas, inte din exakta position.</Text>
        </>
      )}

      {step === SEND_STEP && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Rapporten – de sju S:en</Text>
            <Text style={styles.report} selectable>
              {report}
            </Text>
            <Text style={styles.small}>Fyll i ditt namn och telefonnummer vid Sagesman när du klistrar in rapporten.</Text>
          </View>

          {mapImage && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Kartbild</Text>
              <Image source={{ uri: mapImage }} style={styles.mapImage} resizeMode="cover" accessibilityLabel={`Kartbild med flygvägen, ${path.length} punkter`} />
              <Text style={styles.small}>Följer med som bilaga när du mejlar eller delar. Sparas inte i loggen.</Text>
            </View>
          )}

          <Action label="Kopiera rapport" onPress={copy} primary />
          <Action label={mapImage ? 'Mejla rapport med karta' : 'Mejla rapporten'} onPress={email} />
          <Action label="Dela" onPress={share} />
          <Action label="Skicka sms" onPress={sms} />
          <Action label="Tipsa polisen" onPress={tipPolice} />
          {notice && (
            <Text style={styles.notice} accessibilityLiveRegion="polite">
              {notice}
            </Text>
          )}
          <Action label={`Ring ${POLICE_NON_URGENT}`} onPress={() => callHelpline({ title: `Polisen ${POLICE_NON_URGENT}`, text: '', tel: '11414' })} />
          <Text style={styles.actionNote}>{POLICE_NON_URGENT_HINT}</Text>
          <EmergencyButton />

          {sent && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Skickat?</Text>
              <Text style={styles.cardText}>Spara rapporten i loggen på telefonen, eller radera den. Loggen innehåller positionen.</Text>
              <Action label="Spara i loggen" onPress={save} primary />
              <Action label="Radera rapporten" onPress={discard} />
            </View>
          )}
          <Text style={styles.small}>Appen skickar aldrig något själv. Du trycker alltid själv på Skicka eller Ring.</Text>
        </>
      )}

      {step < SEND_STEP && notice && <Text style={styles.notice}>{notice}</Text>}

      <View style={styles.nav}>
        {step > 0 && <Action label="Tillbaka" onPress={() => setStep((s) => s - 1)} flex />}
        {step < SEND_STEP && <Action label={step === PATH_STEP && !path.length ? 'Hoppa över' : 'Nästa'} onPress={next} primary flex />}
      </View>

      {log.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{`Sparade rapporter (${log.length})`}</Text>
          <Text style={styles.small}>Finns bara på den här telefonen.</Text>
          {log.map((e) => (
            <View key={e.id} style={styles.logItem}>
              <Text style={styles.logDate}>{`${formatDate(new Date(e.savedAt))} kl. ${formatTime(new Date(e.savedAt))}`}</Text>
              <Text style={styles.logText} numberOfLines={4} selectable>
                {e.text}
              </Text>
              <Pressable onPress={() => removeEntry(e.id)} style={styles.link} accessibilityRole="button" accessibilityLabel="Radera sparad rapport">
                <Text style={styles.linkText}>Radera</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </>
  );
}

// ---- Till sjöss – Kustbevakningen ---------------------------------------------------------------

function SeaTab() {
  const styles = useStyles(makeStyles);
  return (
    <>
      <Text style={styles.title} accessibilityRole="header">
        {SEA_INTRO.title}
      </Text>
      <View style={styles.card}>
        <Text style={styles.cardText}>{SEA_INTRO.text}</Text>
        <Bullets items={SEA_TOPICS} />
      </View>
      <View style={styles.warning}>
        <Text style={styles.warningTitle}>{SEA_URGENT}</Text>
      </View>
      <Action
        label={`Ring Kustbevakningen ${COAST_GUARD_LC}`}
        onPress={() => callHelpline({ title: `Kustbevakningen ${COAST_GUARD_LC}`, text: '', tel: COAST_GUARD_LC_TEL })}
        primary
      />
      <Text style={styles.actionNote}>{COAST_GUARD_LC_NOTE}</Text>
      <Action label={`Mejla ${COAST_GUARD_EMAIL}`} onPress={() => Linking.openURL(coastGuardMailto()).catch(() => {})} />
      <EmergencyButton />
      <Text style={styles.small}>Appen skickar aldrig något själv. Du trycker alltid själv på Ring eller Skicka.</Text>
    </>
  );
}

// ---- Om någon försöker värva dig – Säkerhetspolisen ----------------------------------------------

function RecruitTab() {
  const styles = useStyles(makeStyles);
  return (
    <>
      <Text style={styles.title} accessibilityRole="header">
        {RECRUIT_INTRO.title}
      </Text>
      <Text style={styles.hint}>{RECRUIT_INTRO.text}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Så brukar det gå till</Text>
        <Bullets items={RECRUIT_STEPS} numbered />
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Varningssignaler</Text>
        <Bullets items={RECRUIT_SIGNS} />
        <Text style={styles.strong}>{RECRUIT_RELATIVES}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Vad du gör</Text>
        <Bullets items={RECRUIT_ACTIONS} numbered />
      </View>

      <Action
        label={`Ring Säkerhetspolisen ${SAPO_PHONE}`}
        onPress={() => callHelpline({ title: `Säkerhetspolisen ${SAPO_PHONE}`, text: '', tel: SAPO_PHONE_TEL })}
        primary
      />
      <Text style={styles.actionNote}>{SAPO_PHONE_NOTE}</Text>
      <Action label="Öppna Säpos tipsformulär" onPress={() => Linking.openURL(SAPO_TIP_URL).catch(() => {})} />
      <Text style={styles.actionNote}>{SAPO_TIP_NOTE}</Text>
      <EmergencyButton label={RECRUIT_URGENT} />
      <Text style={styles.small}>Appen sparar inga anteckningar om det här. Skriv ner det på papper eller berätta för din säkerhetsansvarige.</Text>
    </>
  );
}

// ---- Små delar ----------------------------------------------------------------------------------

function Tile({ label, sub, on, cols, onPress, children }: { label: string; sub: string; on: boolean; cols: 2 | 3; onPress: () => void; children: React.ReactNode }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.tile, cols === 3 ? styles.tile3 : styles.tile2, on && styles.tileOn, pressed && styles.pressed]}
      accessibilityRole="radio"
      accessibilityState={{ selected: on }}
      accessibilityLabel={`${label}, ${sub}`}
    >
      {children}
      <Text style={styles.tileLabel}>{label}</Text>
      <Text style={styles.tileSub}>{sub}</Text>
    </Pressable>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} selectable>
        {value}
      </Text>
    </View>
  );
}

function Chips<T extends string>({
  title,
  options,
  value,
  onChange,
  multi,
  onToggle,
}: {
  title: string;
  options: readonly T[];
  value?: T;
  onChange?: (v: T | undefined) => void;
  multi?: T[];
  onToggle?: (v: T) => void;
}) {
  const styles = useStyles(makeStyles);
  return (
    <>
      <Text style={styles.label}>{title}</Text>
      <View style={styles.chips}>
        {options.map((o) => {
          const on = multi ? multi.includes(o) : value === o;
          return (
            <Pressable
              key={o}
              onPress={() => (onToggle ? onToggle(o) : onChange?.(on ? undefined : o))}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityRole={multi ? 'checkbox' : 'radio'}
              accessibilityState={multi ? { checked: on } : { selected: on }}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{o}</Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

function Bullets({ items, numbered }: { items: readonly string[]; numbered?: boolean }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.bullets}>
      {items.map((t, i) => (
        <View key={t} style={styles.bulletRow}>
          <Text style={styles.bulletMark}>{numbered ? `${i + 1}.` : '•'}</Text>
          <Text style={styles.bulletText}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

/** Röd knapp för 112. Frågar alltid först (callHelpline). */
function EmergencyButton({ label = `Akut fara? Ring ${EMERGENCY}` }: { label?: string }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      onPress={() => callHelpline({ title: EMERGENCY, text: '', tel: EMERGENCY })}
      style={({ pressed }) => [styles.call, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={styles.callText}>{label}</Text>
    </Pressable>
  );
}

function Action({ label, onPress, primary, flex }: { label: string; onPress: () => void; primary?: boolean; flex?: boolean }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.action, primary && styles.actionPrimary, flex && styles.flex, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <Text style={[styles.actionText, primary && styles.actionTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

// Skarp stil (screenTone.ts): rubriker i fonts.heading med versaler, etiketter i fonts.label,
// toppkant i accent. Gult (accent) bara som yta med mörk text (onAccent).
const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
    tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
    tabOn: { backgroundColor: colors.surface },
    tabText: { color: colors.primary, fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
    tabTextOn: { color: colors.text },
    progress: { flexDirection: 'row', gap: 6 },
    bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
    barOn: { backgroundColor: colors.accent },
    stepNo: { fontFamily: fonts.label, fontSize: 12, color: colors.accentText, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: spacing.sm },
    title: { fontFamily: fonts.heading, fontSize: 30, color: colors.text, textTransform: 'uppercase', marginTop: 2 },
    hint: { fontSize: 14, color: colors.muted, marginBottom: spacing.md },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
    cardTitle: { fontSize: 20, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    cardText: { fontSize: 15, color: colors.muted, marginTop: 4, lineHeight: 22 },
    link: { marginTop: spacing.sm, paddingVertical: 6 },
    linkText: { color: colors.info, fontWeight: '700' },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: spacing.sm },
    tile: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, alignItems: 'center', paddingVertical: spacing.md, paddingHorizontal: 6, marginBottom: spacing.sm },
    tile3: { width: '32%' },
    tile2: { width: '48.5%' },
    tileOn: { borderColor: colors.accent, borderWidth: 2 },
    tileLabel: { fontSize: 13, fontWeight: '700', color: colors.text, textAlign: 'center', marginTop: 6 },
    tileSub: { fontSize: 11, color: colors.muted, textAlign: 'center', marginTop: 2 },
    warning: { backgroundColor: colors.accentSoft, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md },
    warningTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
    warningText: { fontSize: 14, color: colors.text, marginTop: 2, lineHeight: 20 },
    row: { flexDirection: 'row', marginTop: spacing.sm },
    rowLabel: { width: 110, fontFamily: fonts.label, fontSize: 11, color: colors.accentText, textTransform: 'uppercase', letterSpacing: 0.5, paddingTop: 2 },
    rowValue: { flex: 1, fontSize: 15, color: colors.text },
    label: { fontFamily: fonts.label, fontSize: 12, color: colors.text, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: spacing.md, marginBottom: spacing.sm },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingVertical: 8, paddingHorizontal: 14 },
    chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
    chipText: { fontSize: 14, color: colors.text },
    chipTextOn: { color: colors.onAccent, fontWeight: '700' },
    counter: { flexDirection: 'row', alignItems: 'center' },
    countBtn: { width: 44, height: 44, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
    countBtnText: { fontSize: 22, color: colors.text },
    count: { fontFamily: fonts.display, fontSize: 28, color: colors.text, minWidth: 56, textAlign: 'center' },
    input: { minHeight: 90, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface, color: colors.text, padding: spacing.md, fontSize: 15, textAlignVertical: 'top' },
    report: { fontFamily: fonts.labelSoft, fontSize: 13, color: colors.text, lineHeight: 20, marginTop: spacing.sm },
    small: { fontSize: 12, color: colors.muted, marginTop: spacing.sm, lineHeight: 18 },
    mapBox: { height: 340, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, backgroundColor: colors.surface },
    mapOffline: { flex: 1, justifyContent: 'center', padding: spacing.lg },
    mapImage: { width: '100%', aspectRatio: 1, borderRadius: radius.md, marginTop: spacing.sm, backgroundColor: colors.border },
    pointNo: { fontFamily: fonts.label, fontSize: 13, color: colors.accentText, textTransform: 'uppercase', letterSpacing: 1 },
    pathActions: { flexDirection: 'row', gap: spacing.lg },
    notice: { fontSize: 14, fontWeight: '700', color: colors.text, textAlign: 'center', marginVertical: spacing.sm },
    action: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingVertical: 14, alignItems: 'center', marginTop: spacing.sm },
    actionPrimary: { backgroundColor: colors.accent, borderColor: colors.accent },
    actionText: { fontSize: 16, fontWeight: '700', color: colors.text },
    actionTextPrimary: { color: colors.onAccent },
    call: { backgroundColor: colors.danger, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.sm },
    callText: { color: colors.onDanger, fontWeight: '800', fontSize: 16, textAlign: 'center', paddingHorizontal: spacing.sm },
    actionNote: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 4 },
    strong: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: spacing.sm },
    bullets: { marginTop: spacing.sm },
    bulletRow: { flexDirection: 'row', marginTop: 6 },
    bulletMark: { width: 22, fontSize: 15, color: colors.accentText, fontWeight: '700' },
    bulletText: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 22 },
    nav: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, marginBottom: spacing.md },
    logItem: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm, marginTop: spacing.sm },
    logDate: { fontFamily: fonts.label, fontSize: 11, color: colors.accentText, textTransform: 'uppercase' },
    logText: { fontSize: 13, color: colors.text, marginTop: 4, lineHeight: 19 },
  });
