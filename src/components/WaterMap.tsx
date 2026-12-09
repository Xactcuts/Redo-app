import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Camera, Map, Marker } from '@maplibre/maplibre-react-native';
import { STYLE_URL } from '../data/trailMap';
import { TYPE_LABEL, TYPE_LETTER, boundsFor, drinkLabel, hasCoords, type LatLng, type WaterSite } from '../data/waterCrisis';
import { waterMarker } from '../theme';

/** Hur länge kartan får ladda innan vi visar listan i stället (t.ex. utan nät). */
export const MAP_LOAD_TIMEOUT_MS = 15000;

type Props = {
  sites: WaterSite[];
  position?: LatLng | null;
  onSelect: (site: WaterSite) => void;
  /** Kartan gick inte att ladda – oftast saknas uppkoppling. */
  onFail: () => void;
};

/**
 * Karta med vattenplatserna. Bakgrundskartan är samma som Fjällkartans (OpenFreeMap) och kräver nät;
 * markörerna följer med appen. Kartan är alltid ljus, därför fasta färger (`waterMarker` i theme.ts).
 * Varje markör har en bokstav, så att typerna inte bara skiljs åt med färg.
 */
export default function WaterMap({ sites, position, onSelect, onFail }: Props) {
  const loaded = useRef(false);
  const failed = useRef(false);
  const onFailRef = useRef(onFail);
  onFailRef.current = onFail;

  const fail = () => {
    if (failed.current || loaded.current) return;
    failed.current = true;
    onFailRef.current();
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if (!loaded.current) fail();
    }, MAP_LOAD_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, []);

  const placed = sites.filter(hasCoords);
  const bounds = boundsFor(placed, position);
  const single = bounds && bounds[0] === bounds[2] && bounds[1] === bounds[3];
  const initialViewState = !bounds
    ? { center: [15, 62] as [number, number], zoom: 4 }
    : single
      ? { center: [bounds[0], bounds[1]] as [number, number], zoom: 14 }
      : { bounds, padding: { top: 60, right: 40, bottom: 60, left: 40 } };

  return (
    <Map
      style={styles.map}
      mapStyle={STYLE_URL}
      logo={false}
      attribution
      onDidFinishLoadingMap={() => {
        loaded.current = true;
      }}
      onDidFailLoadingMap={fail}
      testID="water-map"
    >
      <Camera initialViewState={initialViewState} />
      {placed.map((s) => (
        <Marker key={s.id} id={s.id} lngLat={[s.lng, s.lat]} anchor="center" onPress={() => onSelect(s)}>
          <View
            style={[styles.marker, { backgroundColor: waterMarker[s.typ] }]}
            accessible
            accessibilityRole="button"
            accessibilityLabel={`${TYPE_LABEL[s.typ]}: ${s.namn}, ${s.ort}. Dricksvatten: ${drinkLabel(s.dricksvatten)}`}
          >
            <Text style={styles.letter}>{TYPE_LETTER[s.typ]}</Text>
          </View>
        </Marker>
      ))}
      {position && (
        <Marker id="me" lngLat={[position.longitude, position.latitude]} anchor="center">
          <View style={styles.me} accessible accessibilityLabel="Din position" />
        </Marker>
      )}
    </Map>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  marker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: waterMarker.onMarker,
  },
  letter: { color: waterMarker.onMarker, fontSize: 15, fontWeight: '800' },
  me: { width: 18, height: 18, borderRadius: 9, backgroundColor: waterMarker.me, borderWidth: 3, borderColor: waterMarker.onMarker },
});
