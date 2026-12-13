import React, { useEffect, useImperativeHandle, useMemo, useRef, type Ref } from 'react';
import { StyleSheet } from 'react-native';
import { Camera, GeoJSONSource, Layer, Map, type MapRef } from '@maplibre/maplibre-react-native';
import { pathGeoJson, type PathPoint } from '../../data/droneReport';
import { STYLE_URL } from '../../data/trailMap';
import { dronePath } from '../../theme';
import { MAP_LOAD_TIMEOUT_MS } from '../WaterMap';

export type FlightPathMapHandle = {
  /** Tar en bild av kartan som den visas nu. Ger en fil-URI i appens cache, eller null om det inte gick. */
  snapshot: () => Promise<string | null>;
};

type Props = {
  path: PathPoint[];
  position?: PathPoint | null;
  onAdd: (p: PathPoint) => void;
  /** Kartan gick inte att ladda – oftast saknas uppkoppling. */
  onFail: () => void;
  ref?: Ref<FlightPathMapHandle>;
};

/**
 * Karta där användaren trycker ut var drönaren flög. Bakgrunden är samma som Fjällkartans och Vatten i
 * kris (OpenFreeMap, kräver nät). Flygvägen och den egna positionen ritas som kartlager och inte som
 * markörer, så att de kommer med i kartbilden (\`snapshot\`). Kartan är alltid ljus (\`dronePath\` i theme.ts).
 */
export default function FlightPathMap({ path, position, onAdd, onFail, ref }: Props) {
  const map = useRef<MapRef>(null);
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

  useImperativeHandle(ref, () => ({
    snapshot: async () => {
      if (!loaded.current || !map.current) return null;
      try {
        return await map.current.createStaticMapImage({ output: 'file' });
      } catch {
        return null;
      }
    },
  }));

  // Kameran startar där användaren står (eller vid första punkten). Den flyttas inte när punkter läggs till.
  const start = useRef(position ?? path[0] ?? null).current;
  const data = useMemo(() => pathGeoJson(path), [path]);
  const me = useMemo(
    () =>
      ({
        type: 'FeatureCollection',
        features: position ? [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [position.longitude, position.latitude] } }] : [],
      }) as GeoJSON.FeatureCollection,
    [position],
  );

  return (
    <Map
      ref={map}
      style={styles.map}
      mapStyle={STYLE_URL}
      logo={false}
      attribution
      onDidFinishLoadingMap={() => {
        loaded.current = true;
      }}
      onDidFailLoadingMap={fail}
      onPress={(e) => {
        const [longitude, latitude] = e.nativeEvent.lngLat;
        onAdd({ latitude, longitude });
      }}
      testID="flight-path-map"
      accessibilityLabel="Karta. Tryck där drönaren flög."
    >
      <Camera initialViewState={start ? { center: [start.longitude, start.latitude], zoom: 15 } : { center: [15, 62], zoom: 4 }} />
      <GeoJSONSource id="me" data={me}>
        <Layer
          type="circle"
          id="me-dot"
          paint={{ 'circle-radius': 8, 'circle-color': dronePath.me, 'circle-stroke-color': dronePath.meStroke, 'circle-stroke-width': 3 }}
        />
      </GeoJSONSource>
      <GeoJSONSource id="flight-path" data={data}>
        <Layer
          type="line"
          id="path-casing"
          filter={['==', ['geometry-type'], 'LineString']}
          layout={{ 'line-join': 'round', 'line-cap': 'round' }}
          paint={{ 'line-color': dronePath.lineCasing, 'line-width': 7 }}
        />
        <Layer
          type="line"
          id="path-line"
          filter={['==', ['geometry-type'], 'LineString']}
          layout={{ 'line-join': 'round', 'line-cap': 'round' }}
          paint={{ 'line-color': dronePath.line, 'line-width': 4 }}
        />
        <Layer
          type="circle"
          id="path-point"
          filter={['==', ['geometry-type'], 'Point']}
          paint={{ 'circle-radius': 12, 'circle-color': dronePath.point, 'circle-stroke-color': dronePath.pointStroke, 'circle-stroke-width': 2 }}
        />
        <Layer
          type="symbol"
          id="path-number"
          filter={['==', ['geometry-type'], 'Point']}
          layout={{ 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-allow-overlap': true, 'text-ignore-placement': true }}
          paint={{ 'text-color': dronePath.number }}
        />
      </GeoJSONSource>
    </Map>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
});
