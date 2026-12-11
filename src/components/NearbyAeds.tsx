import React, { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { findNearbyAeds, type Aed } from '../data/aed';
import { directionsUrl, formatAccuracy, formatDistance, formatPositionNote, getPosition, type Position } from '../utils/location';
import { type Colors, radius, spacing } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type State =
  | { status: 'idle' }
  | { status: 'locating' }
  | { status: 'searching'; position: Position }
  | { status: 'done'; position: Position; aeds: Aed[]; radius: number }
  | { status: 'error'; message: string };

export default function NearbyAeds() {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [state, setState] = useState<State>({ status: 'idle' });

  const run = async () => {
    setState({ status: 'locating' });
    let position: Position;
    try {
      position = await getPosition();
    } catch (e) {
      setState({ status: 'error', message: (e as Error).message });
      return;
    }
    setState({ status: 'searching', position });
    try {
      const { aeds, radius: r } = await findNearbyAeds(position.latitude, position.longitude);
      setState({ status: 'done', position, aeds, radius: r });
    } catch {
      setState({
        status: 'error',
        message: 'Det gick inte att söka efter hjärtstartare just nu. Kontrollera internet, eller använd Hjärtstartarregistret nedan.',
      });
    }
  };

  const busy = state.status === 'locating' || state.status === 'searching';

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Närmast dig</Text>

      <View style={styles.construction} accessibilityRole="text">
        <Text style={styles.constructionTitle}>🚧 Under uppbyggnad</Text>
        <Text style={styles.constructionText}>
          Kartan bygger på OpenStreetMap, där många hjärtstartare ännu saknas. Att ingen visas betyder inte att det inte
          finns någon. Kontrollera även Hjärtstartarregistret eller 112-appen.
        </Text>
      </View>

      <Pressable
        onPress={run}
        disabled={busy}
        style={({ pressed }) => [styles.button, (pressed || busy) && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Visa hjärtstartare nära min position"
      >
        <Text style={styles.buttonText}>{state.status === 'done' ? 'Sök igen' : 'Visa hjärtstartare nära mig'}</Text>
      </Pressable>

      {busy && (
        <View style={styles.row}>
          <ActivityIndicator color={colors.success} />
          <Text style={styles.status}>{state.status === 'locating' ? 'Hittar din position …' : 'Söker hjärtstartare …'}</Text>
        </View>
      )}

      {state.status === 'error' && <Text style={styles.error}>{state.message}</Text>}

      {state.status === 'done' && (
        <>
          <Text style={styles.status}>
            {`${state.position.source === 'nät' ? `${formatPositionNote(state.position)}.` : `Din position: ${formatAccuracy(state.position.accuracy)} noggrann.`} ${
              state.aeds.length > 0
                ? `${state.aeds.length} hjärtstartare inom ${formatDistance(state.radius)}.`
                : `Inga hjärtstartare hittades inom ${formatDistance(state.radius)} i OpenStreetMap.`
            }`}
          </Text>
          {state.aeds.map((a, i) => (
            <AedRow key={a.id} aed={a} nearest={i === 0} />
          ))}
        </>
      )}

      <Text style={styles.privacy}>
        För sökningen skickas din ungefärliga position (avrundad till ca 100 m) till OpenStreetMaps söktjänst Overpass.
        Inget sparas i appen.
      </Text>
      <Text style={styles.attribution}>Kartdata © OpenStreetMap-bidragsgivare (ODbL)</Text>
    </View>
  );
}

function AedRow({ aed, nearest }: { aed: Aed; nearest: boolean }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={[styles.aed, nearest && styles.aedNearest]}>
      {nearest && <Text style={styles.nearestLabel}>NÄRMAST</Text>}
      <Text style={styles.aedName}>{aed.name}</Text>
      <Text style={styles.aedDistance}>{`${formatDistance(aed.distance)} åt ${aed.direction}`}</Text>
      {aed.where && <Text style={styles.aedMeta}>{`📍 ${aed.where}`}</Text>}
      {aed.hours && <Text style={styles.aedMeta}>{`🕒 ${aed.hours}`}</Text>}
      {aed.indoor && !aed.hours && <Text style={styles.aedMeta}>🚪 Sitter inomhus – kan vara låst utanför öppettider</Text>}
      <Pressable
        onPress={() => Linking.openURL(directionsUrl(aed.lat, aed.lon))}
        style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
        accessibilityRole="link"
        accessibilityLabel={`Navigera till ${aed.name}, ${formatDistance(aed.distance)}`}
      >
        <Text style={styles.navText}>🧭 Navigera dit</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  construction: { backgroundColor: colors.accentSoft, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md },
  constructionTitle: { fontSize: 14, fontWeight: '800', color: colors.text },
  constructionText: { fontSize: 13, color: colors.text, marginTop: 4, lineHeight: 19 },
  button: { backgroundColor: colors.successBg, borderRadius: radius.md, paddingVertical: 15, alignItems: 'center', marginTop: spacing.md },
  buttonText: { color: colors.onSuccess, fontSize: 16, fontWeight: '700' },
  pressed: { opacity: 0.7 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  status: { fontSize: 14, color: colors.muted, marginTop: spacing.md, marginLeft: 0, lineHeight: 20, flexShrink: 1 },
  error: { fontSize: 14, color: colors.dangerText, marginTop: spacing.md, lineHeight: 20 },
  aed: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md },
  aedNearest: { borderColor: colors.success, borderWidth: 2, backgroundColor: colors.successSoft },
  nearestLabel: { fontSize: 11, fontWeight: '800', color: colors.success, letterSpacing: 1, marginBottom: 2 },
  aedName: { fontSize: 16, fontWeight: '700', color: colors.text },
  aedDistance: { fontSize: 15, fontWeight: '700', color: colors.success, marginTop: 2 },
  aedMeta: { fontSize: 13, color: colors.muted, marginTop: 4, lineHeight: 18 },
  navButton: { alignSelf: 'flex-start', backgroundColor: colors.surface, borderColor: colors.success, borderWidth: 1, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14, marginTop: spacing.sm },
  navText: { color: colors.success, fontWeight: '700' },
  privacy: { fontSize: 12, color: colors.muted, marginTop: spacing.md, lineHeight: 17 },
  attribution: { fontSize: 11, color: colors.muted, marginTop: 4 },
});
