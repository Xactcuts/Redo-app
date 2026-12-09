import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, type NativeSyntheticEvent } from 'react-native';
import {
  Camera,
  GeoJSONSource,
  Layer,
  LocationManager,
  Map,
  NativeUserLocation,
  OfflineManager,
  RasterDEMSource,
  useCurrentPosition,
  type CameraRef,
  type GeolocationPosition,
  type MapRef,
  type OfflinePack,
  type TrackUserLocation,
  type ViewStateChangeEvent,
} from '@maplibre/maplibre-react-native';
import { useKeepAwake } from '@sayem314/react-native-keep-awake';
import {
  ATTRIBUTION,
  DEM_TILES,
  MAX_PACK_BYTES,
  MAX_PACK_TILES,
  PACK_MAX_ZOOM,
  PACK_MIN_ZOOM,
  POI_COLORS,
  POI_LABELS,
  POI_DATA_DATE,
  START_CENTER,
  STYLE_URL,
  areaSizeKm,
  bundledPois,
  formatCourse,
  formatMb,
  formatSpeed,
  poisToGeoJSON,
  tileCount,
  type Bounds,
  type PoiKind,
} from '../data/trailMap';
import { formatAccuracy, formatSweref } from '../utils/location';
import { type Colors, radius, spacing } from '../theme';
import { useStyles } from '../ThemeContext';

type Saved = { id: string; name: string; bounds: Bounds; percent: number; bytes: number; state: string };
type Download = { id: string; percent: number; bytes: number };

// Stugor, rastskydd och hjälptelefoner följer med appen – en gång, utan nät.
const POIS = poisToGeoJSON(bundledPois());

export default function TrailMapScreen() {
  const styles = useStyles(makeStyles);
  useKeepAwake();
  const mapRef = useRef<MapRef>(null);
  const cameraRef = useRef<CameraRef>(null);
  const [granted, setGranted] = useState<boolean | null>(null);
  const [follow, setFollow] = useState(true);
  const [courseUp, setCourseUp] = useState(false);
  const [view, setView] = useState<{ bounds: Bounds; zoom: number } | null>(null);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [download, setDownload] = useState<Download | null>(null);
  const [showSaved, setShowSaved] = useState(false);

  const live = useCurrentPosition({ enabled: granted === true, minDisplacement: 2 });
  const [first, setFirst] = useState<GeolocationPosition>();
  const coords = (live ?? first)?.coords;
  const [startZoom, setStartZoom] = useState<number | undefined>(undefined);

  // Första positionen direkt – annars kommer den först när man har rört sig.
  useEffect(() => {
    if (!granted) return;
    LocationManager.getCurrentPosition()
      .then((p) => p && setFirst(p))
      .catch(() => {});
  }, [granted]);

  // Zooma in till vandringsnivå första gången positionen hittas.
  useEffect(() => {
    if (coords && startZoom === undefined) setStartZoom(13);
  }, [coords, startZoom]);

  // Behörighet för position.
  useEffect(() => {
    LocationManager.requestPermissions()
      .then(setGranted)
      .catch(() => setGranted(false));
  }, []);

  // Sparade punkter och kartområden.
  const refreshSaved = useCallback(async () => {
    try {
      const packs = await OfflineManager.getPacks();
      const list = await Promise.all(packs.map(packToSaved));
      setSaved(list);
    } catch {
      setSaved([]);
    }
  }, []);

  useEffect(() => {
    refreshSaved();
  }, [refreshSaved]);

  const onRegionDidChange = useCallback((e: NativeSyntheticEvent<ViewStateChangeEvent>) => {
    const { bounds, zoom } = e.nativeEvent;
    setView({ bounds: bounds as Bounds, zoom });
  }, []);

  const trackMode: TrackUserLocation | undefined = follow && granted ? (courseUp ? 'course' : 'default') : undefined;

  // ---- Spara område för användning utan täckning ----

  const startDownload = async () => {
    const bounds = view?.bounds ?? (await mapRef.current?.getBounds());
    if (!bounds) return;
    const tiles = tileCount(bounds as Bounds);
    const size = areaSizeKm(bounds as Bounds);
    const sizeText = `${Math.round(size.width)} × ${Math.round(size.height)} km`;
    if (tiles > MAX_PACK_TILES) {
      Alert.alert(
        'Området är för stort',
        `Området du ser (${sizeText}) behöver ${tiles} kartrutor. En nedladdning får vara högst ${MAX_PACK_TILES}. Zooma in lite och försök igen – du kan spara flera områden.`,
      );
      return;
    }
    Alert.alert('Spara kartan för området?', `Området du ser nu (${sizeText}, ${tiles} kartrutor) sparas i telefonen, så att kartan fungerar utan täckning. Gör det hemma, gärna via wifi.`, [
      { text: 'Avbryt', style: 'cancel' },
      { text: 'Spara', onPress: () => createPack(bounds as Bounds, sizeText) },
    ]);
  };

  const createPack = async (bounds: Bounds, sizeText: string) => {
    const name = `Område ${new Date().toLocaleDateString('sv-SE')} · ${sizeText}`;
    try {
      const pack = await OfflineManager.createPack(
        { mapStyle: STYLE_URL, bounds, minZoom: PACK_MIN_ZOOM, maxZoom: PACK_MAX_ZOOM, metadata: { name, bounds } },
        (p, status) => {
          if (status.completedResourceSize > MAX_PACK_BYTES) {
            p.pause().catch(() => {});
            setDownload(null);
            Alert.alert('Området är för stort', 'Nedladdningen stoppades vid 50 MB. Ta bort området och spara ett mindre.');
            refreshSaved();
            return;
          }
          setDownload({ id: status.id, percent: status.percentage, bytes: status.completedResourceSize });
          if (status.state === 'complete') {
            setDownload(null);
            refreshSaved();
          }
        },
        () => {
          setDownload(null);
          Alert.alert('Det gick inte att spara kartan', 'Kontrollera att du har internet och försök igen.');
          refreshSaved();
        },
      );
      setDownload({ id: pack.id, percent: 0, bytes: 0 });
    } catch {
      Alert.alert('Det gick inte att spara kartan', 'Försök igen om en stund.');
    }
  };

  const removePack = (s: Saved) =>
    Alert.alert('Ta bort sparat område?', s.name, [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Ta bort',
        style: 'destructive',
        onPress: async () => {
          await OfflineManager.deletePack(s.id).catch(() => {});
          refreshSaved();
        },
      },
    ]);

  const showPack = (s: Saved) => {
    setShowSaved(false);
    setFollow(false);
    cameraRef.current?.fitBounds(s.bounds, { duration: 600 });
  };

  // ---- Visning ----

  const sweref = coords ? formatSweref(coords.latitude, coords.longitude) : undefined;
  const course = formatCourse(coords?.heading, coords?.speed);
  const speed = formatSpeed(coords?.speed);

  return (
    <View style={styles.screen}>
      <Map
        ref={mapRef}
        style={styles.map}
        mapStyle={STYLE_URL}
        compass
        compassPosition={{ top: 112, right: 12 }}
        scaleBar
        scaleBarPosition={{ top: 112, left: 12 }}
        attribution
        attributionPosition={{ bottom: 150, right: 8 }}
        logo={false}
        onRegionDidChange={onRegionDidChange}
      >
        <Camera
          ref={cameraRef}
          initialViewState={{ center: START_CENTER, zoom: 8 }}
          zoom={startZoom}
          duration={800}
          trackUserLocation={trackMode}
          onTrackUserLocationChange={(e) => {
            if (!e.nativeEvent.trackUserLocation) setFollow(false);
          }}
        />
        <RasterDEMSource id="terrain" tiles={DEM_TILES} encoding="terrarium" tileSize={256} maxzoom={12}>
          <Layer
            type="hillshade"
            id="hillshade"
            beforeId="waterway_tunnel"
            paint={{ 'hillshade-exaggeration': 0.3 }} // färgerna får standardvärden – Android-delen kraschar på dem i 11.5.1
          />
        </RasterDEMSource>
        {/* Stigar och leder redan från nivå 12, röda och streckade som på fjällkartan. */}
        <Layer
          type="line"
          id="trails"
          source="openmaptiles"
          source-layer="transportation"
          minzoom={11}
          beforeId="road_path_pedestrian"
          filter={['match', ['get', 'class'], ['path', 'track'], true, false]}
          paint={{
            'line-color': '#C0392B',
            'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1, 15, 2.5],
            'line-dasharray': [3, 2],
          }}
        />
        <GeoJSONSource id="pois" data={POIS}>
          <Layer
            type="circle"
            id="poi-circle"
            minzoom={9}
            paint={{
              'circle-radius': ['interpolate', ['linear'], ['zoom'], 9, 4, 14, 8],
              'circle-color': ['match', ['get', 'kind'], 'hut', POI_COLORS.hut, 'phone', POI_COLORS.phone, POI_COLORS.shelter],
              'circle-stroke-color': '#FFFFFF',
              'circle-stroke-width': 2,
            }}
          />
          <Layer
            type="symbol"
            id="poi-label"
            minzoom={11.5}
            layout={{
              'text-field': ['get', 'name'],
              'text-font': ['Noto Sans Regular'],
              'text-size': 12,
              'text-offset': [0, 1.2],
              'text-anchor': 'top',
              'text-optional': true,
            }}
            paint={{ 'text-color': '#2B2B2B', 'text-halo-color': '#FFFFFF', 'text-halo-width': 1.5 }}
          />
        </GeoJSONSource>
        {granted && <NativeUserLocation mode="course" />}
      </Map>

      {/* Överst: position och riktning */}
      <View style={styles.topCard} pointerEvents="box-none">
        <Text style={styles.proto}>🚧 Prototyp – ersätter inte fjällkarta och kompass</Text>
        {granted === false ? (
          <Text style={styles.topText}>Appen får inte använda din position. Slå på platstjänster för appen i telefonens inställningar.</Text>
        ) : coords && sweref ? (
          <>
            <Text style={styles.coord} selectable>
              {sweref}
            </Text>
            <Text style={styles.topText}>
              {`SWEREF 99 TM · ${formatAccuracy(coords.accuracy)}${course ? ` · Du rör dig mot ${course}` : ''}${speed ? ` · ${speed}` : ''}`}
            </Text>
          </>
        ) : (
          <Text style={styles.topText}>Söker gps … Gå gärna ut i det fria.</Text>
        )}
      </View>

      {/* Nederst: knappar */}
      <View style={styles.bottom} pointerEvents="box-none">
        <View style={styles.legend}>
          {(Object.keys(POI_LABELS) as PoiKind[]).map((k) => (
            <View key={k} style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: POI_COLORS[k] }]} />
              <Text style={styles.legendText}>{POI_LABELS[k]}</Text>
            </View>
          ))}
        </View>
        {download && (
          <Text style={styles.progress}>{`Sparar kartan … ${Math.round(download.percent)} % · ${formatMb(download.bytes)}`}</Text>
        )}
        <View style={styles.buttons}>
          <Pressable
            onPress={() => setFollow(true)}
            style={({ pressed }) => [styles.button, follow && styles.buttonOn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Följ min position"
            accessibilityState={{ selected: follow }}
          >
            <Text style={[styles.buttonText, follow && styles.buttonTextOn]}>📍 Följ mig</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setCourseUp(!courseUp);
              setFollow(true);
            }}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={courseUp ? 'Visa norr uppåt' : 'Visa färdriktningen uppåt'}
          >
            <Text style={styles.buttonText}>{courseUp ? '⬆️ Färdriktning' : '🧭 Norr upp'}</Text>
          </Pressable>
          <Pressable
            onPress={startDownload}
            disabled={!!download}
            style={({ pressed }) => [styles.button, (pressed || !!download) && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Spara kartan för området"
          >
            <Text style={styles.buttonText}>⬇️ Spara</Text>
          </Pressable>
        </View>
        <Pressable onPress={() => setShowSaved(true)} accessibilityRole="button" accessibilityLabel="Sparade områden">
          <Text style={styles.savedLink}>
            {saved.length === 0 ? 'Inga områden sparade för användning utan täckning' : `${saved.length} ${saved.length === 1 ? 'område sparat' : 'områden sparade'} – visa ›`}
          </Text>
        </Pressable>
      </View>

      <Modal visible={showSaved} animationType="slide" transparent onRequestClose={() => setShowSaved(false)}>
        <View style={styles.modalBack}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Sparade kartområden</Text>
            <Text style={styles.modalText}>
              {`Kartan i de här områdena fungerar utan täckning. Spara området hemma innan turen: zooma till det du vill ha och tryck ⬇️ Spara. Högst ${MAX_PACK_TILES} kartrutor per område.`}
            </Text>
            <ScrollView style={styles.modalList}>
              {saved.length === 0 && <Text style={styles.modalText}>Inga områden sparade än.</Text>}
              {saved.map((s) => (
                <View key={s.id} style={styles.savedRow}>
                  <Pressable onPress={() => showPack(s)} style={styles.flex} accessibilityRole="button" accessibilityLabel={`Visa ${s.name}`}>
                    <Text style={styles.savedName}>{s.name}</Text>
                    <Text style={styles.savedMeta}>
                      {s.state === 'complete' ? `Klart · ${formatMb(s.bytes)}` : `${Math.round(s.percent)} % · ${formatMb(s.bytes)}`}
                    </Text>
                  </Pressable>
                  <Pressable onPress={() => removePack(s)} accessibilityRole="button" accessibilityLabel={`Ta bort ${s.name}`} style={styles.remove}>
                    <Text style={styles.removeText}>Ta bort</Text>
                  </Pressable>
                </View>
              ))}
            </ScrollView>
            <Text style={styles.attribution}>{`${ATTRIBUTION}. Stugor, rastskydd och hjälptelefoner från OpenStreetMap ${POI_DATA_DATE} – alla hjälptelefoner finns inte med, kontrollera på fjällkartan.`}</Text>
            <Pressable onPress={() => setShowSaved(false)} style={({ pressed }) => [styles.close, pressed && styles.pressed]} accessibilityRole="button">
              <Text style={styles.closeText}>Stäng</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

async function packToSaved(p: OfflinePack): Promise<Saved> {
  const status = await p.status().catch(() => undefined);
  const meta = p.metadata as { name?: string; bounds?: Bounds };
  return {
    id: p.id,
    name: meta.name ?? 'Sparat område',
    bounds: meta.bounds ?? p.bounds,
    percent: status?.percentage ?? 0,
    bytes: status?.completedResourceSize ?? 0,
    state: status?.state ?? 'inactive',
  };
}

const shadow = Platform.select({
  ios: { shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
  default: { elevation: 4 },
});

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  screen: { flex: 1, backgroundColor: colors.background },
  map: { flex: 1 },
  topCard: { position: 'absolute', top: spacing.sm, left: spacing.sm, right: spacing.sm, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, ...shadow },
  proto: { fontSize: 11, color: colors.accentText, fontWeight: '700', marginBottom: 4 },
  coord: { fontSize: 20, fontWeight: '800', color: colors.success, fontVariant: ['tabular-nums'] },
  topText: { fontSize: 13, color: colors.text, marginTop: 2, lineHeight: 18 },
  bottom: { position: 'absolute', bottom: spacing.md, left: spacing.sm, right: spacing.sm },
  legend: { flexDirection: 'row', alignSelf: 'flex-start', gap: spacing.md, backgroundColor: colors.surface, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, marginBottom: spacing.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: '#fff' },
  legendText: { fontSize: 12, color: colors.text, fontWeight: '600' },
  progress: { fontSize: 13, fontWeight: '700', color: colors.text, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.sm, marginBottom: spacing.sm, textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: spacing.sm },
  button: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border, ...shadow },
  buttonOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  buttonText: { fontSize: 14, fontWeight: '700', color: colors.primary },
  buttonTextOn: { color: colors.onPrimary },
  savedLink: { fontSize: 13, fontWeight: '700', color: colors.primary, textAlign: 'center', backgroundColor: colors.surface, borderRadius: 999, paddingVertical: 6, marginTop: spacing.sm, overflow: 'hidden' },
  modalBack: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'flex-end' },
  modal: { backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.lg, maxHeight: '75%' },
  modalTitle: { fontSize: 19, fontWeight: '800', color: colors.text },
  modalText: { fontSize: 14, color: colors.muted, marginTop: spacing.sm, lineHeight: 20 },
  modalList: { marginTop: spacing.md },
  savedRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  savedName: { fontSize: 15, fontWeight: '700', color: colors.text },
  savedMeta: { fontSize: 13, color: colors.muted, marginTop: 2 },
  remove: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  removeText: { color: colors.dangerText, fontWeight: '700' },
  attribution: { fontSize: 11, color: colors.muted, marginTop: spacing.md, lineHeight: 16 },
  close: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.md },
  closeText: { color: colors.onPrimary, fontSize: 15, fontWeight: '700' },
});
