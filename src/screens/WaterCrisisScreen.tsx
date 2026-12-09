import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RootStackParamList } from '../navigation/types';
import { useAuth } from '../auth/AuthContext';
import WaterMap from '../components/WaterMap';
import {
  INFO_LINE,
  KRISINFO,
  NO_MAP_OFFLINE,
  POSITION_EXPLANATION,
  STORAGE_PREFIX,
  TYPES,
  TYPE_HINT,
  TYPE_LABEL,
  TYPE_LETTER,
  WATER_ADVICE,
  WATER_DATA_DATE,
  drinkLabel,
  findKommun,
  hasCoords,
  searchKommuner,
  siteCountByKommun,
  sitesForKommun,
  sortSites,
  type Kommun,
  type LatLng,
  type SiteWithDistance,
} from '../data/waterCrisis';
import { formatDistance, getPosition } from '../utils/location';
import { type Colors, fonts, radius, spacing, waterMarker } from '../theme';
import { useStyles, useTheme } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Water Crisis'>;
type Tab = 'list' | 'map';

export const waterKey = (uid?: string | null) => `${STORAGE_PREFIX}${uid ?? 'guest'}`;

const COUNTS = siteCountByKommun();

/** Vatten i kris – alltid gratis. Platserna följer med appen och fungerar utan nät. */
export default function WaterCrisisScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const { user } = useAuth();
  const key = waterKey(user?.uid);

  const [kommun, setKommun] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [picking, setPicking] = useState(false);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'list');
  const [mapFailed, setMapFailed] = useState(false);
  // Positionen finns bara i minnet medan skärmen är öppen – den sparas aldrig.
  const [position, setPosition] = useState<LatLng | null>(null);
  const [locating, setLocating] = useState(false);
  const [posError, setPosError] = useState<string | null>(null);

  // Vald kommun sparas lokalt.
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        const saved = raw ? (JSON.parse(raw) as { kommun?: string }).kommun : undefined;
        if (alive && saved && findKommun(saved)) setKommun(saved);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [key]);

  const chooseKommun = (k: Kommun | null) => {
    setPicking(false);
    setShowAll(false);
    setKommun(k?.namn ?? null);
    if (k) AsyncStorage.setItem(key, JSON.stringify({ kommun: k.namn })).catch(() => {});
    else AsyncStorage.removeItem(key).catch(() => {});
  };

  const askPosition = () =>
    Alert.alert('Använda din position?', POSITION_EXPLANATION, [
      { text: 'Inte nu', style: 'cancel' },
      { text: 'Fortsätt', onPress: locate },
    ]);

  const locate = async () => {
    setLocating(true);
    setPosError(null);
    try {
      const p = await getPosition();
      setPosition({ latitude: p.latitude, longitude: p.longitude });
    } catch (e) {
      setPosError((e as Error).message);
    } finally {
      setLocating(false);
    }
  };

  const callInfo = () =>
    Alert.alert(`Ringa ${INFO_LINE.title}?`, 'Information om allvarliga händelser i samhället. Du kommer att lämna appen och ringa.', [
      { text: 'Avbryt', style: 'cancel' },
      { text: 'Ring', onPress: () => Linking.openURL(`tel:${INFO_LINE.tel}`) },
    ]);

  const chosen = findKommun(kommun);
  const kommunSites = useMemo(() => sitesForKommun(showAll ? null : kommun), [showAll, kommun]);
  const rows = useMemo(() => sortSites(kommunSites, position), [kommunSites, position]);
  const placedCount = kommunSites.filter(hasCoords).length;
  const emptyKommun = !!kommun && !showAll && kommunSites.length === 0;

  const openTab = (t: Tab) => {
    if (t === 'map') setMapFailed(false); // nytt försök
    setTab(t);
  };

  const onMapFail = () => {
    setMapFailed(true);
    setTab('list');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.advice} accessibilityRole="text">
        <Text style={styles.adviceText}>{WATER_ADVICE}</Text>
      </View>

      <Text style={styles.section}>Din kommun</Text>
      <Pressable
        onPress={() => setPicking(true)}
        style={({ pressed }) => [styles.picker, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={chosen ? `Vald kommun: ${chosen.namn}. Tryck för att byta` : 'Välj kommun'}
      >
        <Text style={styles.pickerText}>{chosen ? chosen.namn : 'Välj kommun'}</Text>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      <Pressable
        onPress={askPosition}
        disabled={locating}
        style={({ pressed }) => [styles.button, (pressed || locating) && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Använd min position för att sortera platserna efter avstånd"
      >
        <Text style={styles.buttonText}>{locating ? 'Söker din position …' : position ? '📍 Uppdatera min position' : '📍 Använd min position'}</Text>
      </Pressable>
      {position && <Text style={styles.hint}>Platserna är sorterade efter avstånd. Positionen sparas inte.</Text>}
      {posError && <Text style={styles.error}>{posError}</Text>}

      <View style={styles.links}>
        {chosen?.webbplats && (
          <LinkRow label={`${chosen.namn} kommuns webbplats`} onPress={() => Linking.openURL(chosen.webbplats as string)} />
        )}
        <LinkRow label={KRISINFO.title} onPress={() => Linking.openURL(KRISINFO.url)} />
        <LinkRow label={`Ring ${INFO_LINE.title} för information om allvarliga händelser`} onPress={callInfo} role="button" />
      </View>

      <View style={styles.tabs} accessibilityRole="tablist">
        {(['list', 'map'] as Tab[]).map((t) => (
          <Pressable
            key={t}
            onPress={() => openTab(t)}
            style={[styles.tab, tab === t && styles.tabOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t }}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextOn]}>{t === 'list' ? 'Lista' : 'Karta'}</Text>
          </Pressable>
        ))}
      </View>

      {mapFailed && tab === 'list' && (
        <View style={styles.notice} accessibilityRole="alert">
          <Text style={styles.noticeText}>{NO_MAP_OFFLINE}</Text>
        </View>
      )}

      {emptyKommun ? (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            {`Vi har inga vattenplatser för ${kommun} än. Följ kommunens besked och krisinformation.se.`}
          </Text>
          <Pressable onPress={() => setShowAll(true)} accessibilityRole="button" style={styles.inlineLink}>
            <Text style={styles.linkText}>Visa platser i alla kommuner ›</Text>
          </Pressable>
        </View>
      ) : tab === 'map' ? (
        placedCount === 0 ? (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>Platserna har inga koordinater än och kan inte visas på kartan. Alla finns i listan.</Text>
          </View>
        ) : (
          <>
            <View style={styles.mapBox}>
              <WaterMap
                sites={kommunSites}
                position={position}
                onSelect={(s) => navigation.navigate('Water Site', { id: s.id })}
                onFail={onMapFail}
              />
            </View>
            <Legend />
            {placedCount < kommunSites.length && (
              <Text style={styles.hint}>{`${kommunSites.length - placedCount} platser saknar koordinater och visas bara i listan.`}</Text>
            )}
          </>
        )
      ) : (
        rows.map((r) => <SiteRow key={r.site.id} row={r} onPress={() => navigation.navigate('Water Site', { id: r.site.id })} />)
      )}

      <Text style={styles.footer}>{`Platserna kommer från kommunernas webbplatser och kontrollerades senast ${WATER_DATA_DATE}. Kommunen kan ändra eller stänga platser – följ alltid kommunens besked.`}</Text>

      <KommunPicker visible={picking} onClose={() => setPicking(false)} onChoose={chooseKommun} />
    </ScrollView>
  );
}

function LinkRow({ label, onPress, role = 'link' }: { label: string; onPress: () => void; role?: 'link' | 'button' }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]} accessibilityRole={role}>
      <Text style={styles.linkText}>{label}</Text>
      <Text style={styles.chevron}>{role === 'link' ? '↗' : '›'}</Text>
    </Pressable>
  );
}

function SiteRow({ row, onPress }: { row: SiteWithDistance; onPress: () => void }) {
  const styles = useStyles(makeStyles);
  const { site, distance } = row;
  const drink = drinkLabel(site.dricksvatten);
  const dist = distance !== null ? formatDistance(distance) : null;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${site.namn}, ${site.ort}. ${TYPE_LABEL[site.typ]}. Dricksvatten: ${drink}. Kostnad: ${site.kostnad}${dist ? `. ${dist} bort` : ''}`}
    >
      <View style={styles.row}>
        <View style={styles.flex}>
          <Text style={styles.type}>{TYPE_LABEL[site.typ]}</Text>
          <Text style={styles.cardTitle}>{site.namn}</Text>
          <Text style={styles.cardText}>{site.ort}</Text>
        </View>
        {dist && <Text style={styles.distance}>{dist}</Text>}
      </View>
      <Text style={styles.meta}>{`Dricksvatten: ${drink} · ${site.kostnad}`}</Text>
    </Pressable>
  );
}

function Legend() {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.legend} accessibilityLabel="Teckenförklaring">
      {TYPES.map((t) => (
        <View key={t} style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: waterMarker[t] }]}>
            <Text style={styles.legendLetter}>{TYPE_LETTER[t]}</Text>
          </View>
          <View style={styles.flex}>
            <Text style={styles.legendTitle}>{TYPE_LABEL[t]}</Text>
            <Text style={styles.legendText}>{TYPE_HINT[t]}</Text>
          </View>
        </View>
      ))}
      <View style={styles.legendItem}>
        <View style={[styles.legendDot, styles.legendMe]} />
        <Text style={styles.legendTitle}>Din position</Text>
      </View>
    </View>
  );
}

function KommunPicker({ visible, onClose, onChoose }: { visible: boolean; onClose: () => void; onChoose: (k: Kommun | null) => void }) {
  const styles = useStyles(makeStyles);
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchKommuner(query), [query]);
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalBack}>
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Välj kommun</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Sök kommun"
            placeholderTextColor={colors.muted}
            style={styles.search}
            accessibilityLabel="Sök kommun"
            autoCorrect={false}
          />
          <FlatList
            data={results}
            keyExtractor={(k) => k.kod}
            keyboardShouldPersistTaps="handled"
            style={styles.modalList}
            ListHeaderComponent={
              <Pressable onPress={() => onChoose(null)} style={styles.kommunRow} accessibilityRole="button">
                <Text style={styles.kommunName}>Alla kommuner</Text>
              </Pressable>
            }
            ListEmptyComponent={<Text style={styles.cardText}>Ingen kommun matchar.</Text>}
            renderItem={({ item }) => {
              const n = COUNTS[item.namn] ?? 0;
              const count = n === 0 ? 'Inga platser än' : n === 1 ? '1 plats' : `${n} platser`;
              return (
                <Pressable
                  onPress={() => onChoose(item)}
                  style={({ pressed }) => [styles.kommunRow, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.namn}, ${count}`}
                >
                  <Text style={styles.kommunName}>{item.namn}</Text>
                  <Text style={styles.kommunCount}>{count}</Text>
                </Pressable>
              );
            }}
          />
          <Pressable onPress={onClose} style={({ pressed }) => [styles.close, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={styles.closeText}>Stäng</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    pressed: { opacity: 0.7 },
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
    advice: { backgroundColor: colors.accent, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
    adviceText: { color: colors.onAccent, fontSize: 16, lineHeight: 23, fontWeight: '600' },
    section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.md, marginBottom: spacing.sm, fontFamily: fonts.label },
    picker: { flexDirection: 'row', alignItems: 'center', minHeight: 56, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.lg, marginBottom: spacing.md },
    pickerText: { flex: 1, fontSize: 18, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
    button: { minHeight: 52, backgroundColor: colors.primary, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
    buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
    hint: { fontSize: 14, color: colors.muted, marginTop: spacing.sm, lineHeight: 20 },
    error: { fontSize: 14, color: colors.text, marginTop: spacing.sm, lineHeight: 20 },
    links: { marginTop: spacing.md },
    linkRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    linkText: { flex: 1, color: colors.primary, fontWeight: '700', fontSize: 15 },
    inlineLink: { paddingVertical: spacing.sm, marginTop: spacing.sm },
    tabs: { flexDirection: 'row', marginTop: spacing.lg, marginBottom: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
    tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
    tabOn: { backgroundColor: colors.primary },
    tabText: { fontFamily: fonts.label, fontSize: 14, textTransform: 'uppercase', letterSpacing: 1, color: colors.text },
    tabTextOn: { color: colors.onPrimary },
    notice: { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.accent, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
    noticeText: { fontSize: 15, color: colors.text, lineHeight: 22 },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
    row: { flexDirection: 'row', alignItems: 'flex-start' },
    type: { fontFamily: fonts.label, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8, color: colors.muted, marginBottom: 2 },
    cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
    cardText: { fontSize: 15, color: colors.muted, marginTop: 2, lineHeight: 22 },
    distance: { fontSize: 17, color: colors.text, fontFamily: fonts.heading, marginLeft: spacing.sm },
    meta: { fontSize: 15, color: colors.text, marginTop: spacing.sm },
    mapBox: { height: 420, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
    legend: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.md, marginTop: spacing.md, gap: spacing.sm },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    legendDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    legendMe: { width: 18, height: 18, borderRadius: 9, marginHorizontal: 5, backgroundColor: waterMarker.me, borderWidth: 3, borderColor: waterMarker.onMarker },
    legendLetter: { color: waterMarker.onMarker, fontWeight: '800', fontSize: 14 },
    legendTitle: { fontSize: 15, color: colors.text, fontWeight: '700' },
    legendText: { fontSize: 13, color: colors.muted },
    footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.lg, lineHeight: 18 },
    modalBack: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'flex-end' },
    modal: { backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.lg, maxHeight: '85%' },
    modalTitle: { fontSize: 22, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase' },
    search: { minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, fontSize: 16, color: colors.text, backgroundColor: colors.background, marginTop: spacing.md },
    modalList: { marginTop: spacing.sm },
    kommunRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48, borderBottomWidth: 1, borderBottomColor: colors.border },
    kommunName: { flex: 1, fontSize: 16, color: colors.text },
    kommunCount: { fontSize: 13, color: colors.muted },
    close: { backgroundColor: colors.primary, borderRadius: radius.md, minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: spacing.md },
    closeText: { color: colors.onPrimary, fontSize: 15, fontWeight: '700' },
  });
