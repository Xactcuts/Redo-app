import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { LockedLinkHint } from '../components/RequireTier';
import { callHelpline } from '../components/HelplineList';
import PrepChecklist from '../components/PrepChecklist';
import {
  CALC_DAYS,
  CATEGORIES,
  EVAC_CATEGORIES,
  EVAC_PREFIX,
  EVACUATION,
  HESA_FREDRIK_TEST,
  LONG_CRISIS_INTRO,
  POWER_PHASES,
  POWER_TOPICS,
  PREP_LINKS,
  ROUTINE,
  SCENARIOS,
  SE_ALERT,
  SIGNALS,
  STORAGE_PREFIX,
  roundKcal,
  supplyNeeds,
  TOTAL_DEFENCE,
} from '../data/preparedness';
import { CARE_INTRO, CARE_LINKS, CARE_SECTIONS, POISON_INFO_TEL } from '../data/medicalCare';
import { SHELTER_FACTS } from '../data/shelter';
import { WATER_INTRO, WATER_LINKS, WATER_SECTIONS, type PrepSection } from '../data/waterHygiene';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Home Preparedness'>;

type Tab = 'list' | 'calc' | 'power' | 'water' | 'care' | 'long' | 'war';

const TABS: [Tab, string][] = [
  ['list', 'Checklista'],
  ['calc', 'Räkna'],
  ['power', 'Strömavbrott'],
  ['water', 'Vatten och hygien'],
  ['care', 'Läkemedel och omsorg'],
  ['long', 'Långvarig kris'],
  ['war', 'Larm och krig'],
];

export default function HomePreparednessScreen({ route, navigation }: Props) {
  const styles = useStyles(makeStyles);
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'list');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <View style={styles.infoBar}>
        <Pressable
          onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
          style={({ pressed }) => [styles.infoButton, styles.infoDanger, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ring 112 vid akut fara"
        >
          <Text style={styles.infoDangerText}>Akut fara: 112</Text>
        </Pressable>
        <Pressable
          onPress={() => callHelpline({ title: '113 13', text: '', tel: '11313' })}
          style={({ pressed }) => [styles.infoButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ring 113 13 för information vid kris"
        >
          <Text style={styles.infoText}>Information: 113 13</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabs}
        accessibilityRole="tablist"
      >
        {TABS.map(([key, label]) => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            style={[styles.tab, tab === key && styles.tabOn]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === key }}
          >
            <Text style={[styles.tabText, tab === key && styles.tabTextOn]}>{label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {tab === 'list' && <Checklist onCalc={() => setTab('calc')} />}
      {tab === 'calc' && <Calculator />}
      {tab === 'power' && <PowerOutage />}
      {tab === 'long' && <LongCrisis onBreathing={() => navigation.navigate('Self-Help Exercises', { exercise: 'breathing' })} />}
      {tab === 'water' && (
        <SectionsTab intro={WATER_INTRO} sections={WATER_SECTIONS} links={WATER_LINKS}>
          <Pressable
            onPress={() => navigation.navigate('Water Crisis')}
            style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <View style={styles.flex}>
              <Text style={styles.itemTitle}>🚰 Vatten i kris</Text>
              <Text style={styles.meta}>Var kommunen delar ut vatten vid en störning</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </SectionsTab>
      )}
      {tab === 'care' && (
        <SectionsTab intro={CARE_INTRO} sections={CARE_SECTIONS} links={CARE_LINKS}>
          <Pressable
            onPress={() => callHelpline({ title: 'Giftinformationscentralen', text: '', tel: POISON_INFO_TEL.replace(/\D/g, '') })}
            style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Ring Giftinformationscentralen"
          >
            <View style={styles.flex}>
              <Text style={styles.itemTitle}>☎️ Giftinformationscentralen</Text>
              <Text style={styles.meta}>{`${POISON_INFO_TEL} – vid förgiftning som inte är akut. Akut: 112`}</Text>
            </View>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('ICE Card')}
            style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <View style={styles.flex}>
              <Text style={styles.itemTitle}>🆘 Nödkort</Text>
              <Text style={styles.meta}>Läkemedel, allergier och anhöriga – att visa för räddningspersonal</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </SectionsTab>
      )}
      {tab === 'war' && <WarningsAndWar onShelter={() => navigation.navigate('Shelter')} />}

      <Pressable
        onPress={() => navigation.navigate('Family Plan')}
        style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <View style={styles.flex}>
          <Text style={styles.itemTitle}>👨‍👩‍👧 Familjens krisplan</Text>
          <Text style={styles.meta}>Mötesplats, telefonnummer och vem som hämtar barnen</Text>
          <LockedLinkHint route="Family Plan" />
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      <Pressable
        onPress={() => navigation.navigate('Warning Signals')}
        style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <View style={styles.flex}>
          <Text style={styles.itemTitle}>📢 Så låter varningssignalerna</Text>
          <Text style={styles.meta}>VMA, flyglarm och beredskapslarm – lyssna och se nästa provlarm</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      <Pressable
        onPress={() => navigation.navigate('Home Fire')}
        style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <View style={styles.flex}>
          <Text style={styles.itemTitle}>🔥 Brand i hemmet</Text>
          <Text style={styles.meta}>Brandvarnare, utrymning och vad du gör om det brinner</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>

      <Text style={styles.section}>Läs mer hos myndigheterna</Text>
      {PREP_LINKS.filter((l) => !l.url.includes('sa-later-de-olika-varningssignalerna')).map((l) => (
        <Pressable
          key={l.url}
          onPress={() => Linking.openURL(l.url)}
          style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel={`Öppna ${l.title}`}
        >
          <View style={styles.flex}>
            <Text style={styles.itemTitle}>{l.title}</Text>
            <Text style={styles.meta}>{l.source}</Text>
          </View>
          <Text style={styles.chevron}>↗</Text>
        </Pressable>
      ))}
      <Text style={styles.footer}>
        Råden kommer från Krisinformation.se, Myndigheten för civilt försvar, Livsmedelsverket, Socialstyrelsen och
        Riksbanken. Kontrollerade november 2026.
      </Text>
    </ScrollView>
  );
}

// ---- Checklista ------------------------------------------------------------------------
function Checklist({ onCalc }: { onCalc: () => void }) {
  const styles = useStyles(makeStyles);
  return (
    <PrepChecklist
      edge="accent"
      categories={CATEGORIES}
      storagePrefix={STORAGE_PREFIX}
      title="Klara er själva i minst en vecka"
      intro="Vid en kris går samhällets hjälp först till dem som behöver den mest. Planera för att klara dig utan el, vatten och möjlighet att handla mat i minst en vecka."
    >
      <Pressable onPress={onCalc} style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]} accessibilityRole="button">
        <Text style={styles.emoji}>🧮</Text>
        <View style={styles.flex}>
          <Text style={styles.itemTitle}>Hur mycket behöver ni?</Text>
          <Text style={styles.meta}>Räkna ut vatten, mat och kontanter för ert hushåll</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
    </PrepChecklist>
  );
}

// ---- Matlagerkalkylator ------------------------------------------------------------------
function Calculator() {
  const styles = useStyles(makeStyles);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [dogs, setDogs] = useState(0);
  const [cats, setCats] = useState(0);
  const [days, setDays] = useState<number>(7);
  const n = supplyNeeds({ adults, children, dogs, cats, days });
  const kr = (x: number) => x.toLocaleString('sv-SE');
  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ert hushåll</Text>
        <Stepper label="Vuxna" value={adults} onChange={setAdults} min={1} />
        <Stepper label="Barn" value={children} onChange={setChildren} min={0} />
        <Stepper label="Hundar" value={dogs} onChange={setDogs} min={0} />
        <Stepper label="Katter" value={cats} onChange={setCats} min={0} />
        <Text style={[styles.itemTitle, styles.subhead]}>Antal dagar</Text>
        <View style={styles.dayRow} accessibilityRole="radiogroup">
          {CALC_DAYS.map((d) => (
            <Pressable
              key={d}
              onPress={() => setDays(d)}
              style={[styles.dayChip, days === d && styles.dayChipOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: days === d }}
              accessibilityLabel={`${d} dagar`}
            >
              <Text style={[styles.dayChipText, days === d && styles.dayChipTextOn]}>{`${d} dagar`}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.card, styles.needsCard]}>
        <Text style={styles.cardTitle}>{`Det här behöver ni för ${n.days} dagar`}</Text>
        <Text style={styles.need}>{`💧 Vatten: ${kr(n.waterMin)}–${kr(n.waterMax)} liter`}</Text>
        <Text style={styles.needSub}>3–5 liter per person och dygn, till dryck och matlagning.</Text>
        <Text style={styles.need}>{`🍞 Energi: ca ${kr(roundKcal(n.kcalMin))}–${kr(roundKcal(n.kcalMax))} kcal`}</Text>
        <Text style={styles.needSub}>
          En vuxen behöver ungefär 1 800–2 800 kcal per dag, barn 1 100–3 000 beroende på ålder (Livsmedelsverket).
        </Text>
        <Text style={styles.need}>{`💵 Kontanter: ${kr(n.cash)} kr`}</Text>
        <Text style={styles.needSub}>Riksbanken rekommenderar ungefär 1 000 kr per vuxen för en vecka, i olika valörer.</Text>
        {n.pets > 0 && (
          <>
            <Text style={styles.need}>{`🐾 Djuren: mat och vatten för ${n.days < 7 ? 'minst 7' : n.days} dagar`}</Text>
            <Text style={styles.needSub}>Jordbruksverket rekommenderar minst en veckas förråd och djurens mediciner för en månad.</Text>
          </>
        )}
      </View>
      <Text style={styles.small}>Ungefärliga mängder. Tänk på särskilda behov – till exempel mediciner, specialkost och barnmat.</Text>
    </>
  );
}

// ---- Strömavbrott timme för timme ----------------------------------------------------------
function PowerOutage() {
  const styles = useStyles(makeStyles);
  return (
    <>
      <Text style={styles.lead}>Vad du gör när strömmen går – från första timmen till flera dygn.</Text>
      {POWER_PHASES.map((p, i) => (
        <View key={p.when} style={styles.card}>
          <View style={styles.row}>
            <View style={styles.phaseNo}>
              <Text style={styles.phaseNoText}>{String(i + 1)}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.phaseWhen}>{`${p.emoji} ${p.when.toUpperCase()}`}</Text>
              <Text style={styles.cardTitle}>{p.title}</Text>
            </View>
          </View>
          {p.do.map((d) => (
            <Text key={d} style={styles.bullet}>{`•  ${d}`}</Text>
          ))}
        </View>
      ))}
      {POWER_TOPICS.map((t) => (
        <Fold key={t.title} emoji={t.emoji} title={t.title}>
          {t.points.map((d) => (
            <Text key={d} style={styles.bullet}>{`•  ${d}`}</Text>
          ))}
        </Fold>
      ))}
    </>
  );
}

function Stepper({ label, value, onChange, min }: { label: string; value: number; onChange: (n: number) => void; min: number }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.stepper}>
      <Text style={[styles.itemTitle, styles.flex]}>{label}</Text>
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        style={styles.stepButton}
        accessibilityRole="button"
        accessibilityLabel={`Färre ${label.toLowerCase()}`}
      >
        <Text style={styles.stepButtonText}>−</Text>
      </Pressable>
      <Text style={styles.stepValue}>{String(value)}</Text>
      <Pressable
        onPress={() => onChange(Math.min(20, value + 1))}
        style={styles.stepButton}
        accessibilityRole="button"
        accessibilityLabel={`Fler ${label.toLowerCase()}`}
      >
        <Text style={styles.stepButtonText}>+</Text>
      </Pressable>
    </View>
  );
}

// ---- Långvarig kris --------------------------------------------------------------------
function LongCrisis({ onBreathing }: { onBreathing: () => void }) {
  const styles = useStyles(makeStyles);
  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Var beredd på att det kan ta tid</Text>
        <Text style={styles.cardText}>{LONG_CRISIS_INTRO}</Text>
      </View>
      {SCENARIOS.map((s) => (
        <Fold key={s.title} emoji={s.emoji} title={s.title}>
          <Text style={styles.cardText}>{s.text}</Text>
          {s.do.map((d) => (
            <Text key={d} style={styles.bullet}>{`•  ${d}`}</Text>
          ))}
          {s.title.startsWith('Oro') && (
            <Pressable onPress={onBreathing} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
              <Text style={styles.buttonText}>Lugna kroppen med en andningsövning</Text>
            </Pressable>
          )}
        </Fold>
      ))}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🔁 Håll beredskapen levande</Text>
        {ROUTINE.map((r) => (
          <Text key={r} style={styles.bullet}>{`•  ${r}`}</Text>
        ))}
      </View>
    </>
  );
}

// ---- Larm, skyddsrum och krig ------------------------------------------------------------
function WarningsAndWar({ onShelter }: { onShelter: () => void }) {
  const styles = useStyles(makeStyles);
  return (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📢 Hesa Fredrik – lär dig signalerna</Text>
        <Text style={styles.cardText}>{HESA_FREDRIK_TEST}</Text>
        {SIGNALS.map((s) => (
          <View key={s.title} style={styles.signal}>
            <Text style={styles.itemTitle}>{s.title}</Text>
            <Text style={styles.pattern}>{s.pattern}</Text>
            {s.do.map((d) => (
              <Text key={d} style={styles.bullet}>{`•  ${d}`}</Text>
            ))}
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>📱 SE-Alert i mobilen</Text>
        <Text style={styles.cardText}>{SE_ALERT}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🛡️ Skyddsrum</Text>
        {SHELTER_FACTS.slice(0, 2).map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
        <Pressable onPress={onShelter} style={({ pressed }) => [styles.button, pressed && styles.pressed]} accessibilityRole="button">
          <Text style={styles.buttonText}>Skyddsrum och stanna inne ›</Text>
        </Pressable>
      </View>

      <Fold emoji="🎒" title="Om du måste lämna hemmet">
        {EVACUATION.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
      </Fold>

      <PrepChecklist
        edge="accent"
        categories={EVAC_CATEGORIES}
        storagePrefix={EVAC_PREFIX}
        title="🎒 Packa en evakueringsväska"
        intro="Om du måste lämna hemmet snabbt – vid brand, översvämning, gasutsläpp eller krig – ska väskan vara klar. Bocka av när du packar."
      />

      <Fold emoji="🇸🇪" title="Totalförsvaret och din plikt">
        {TOTAL_DEFENCE.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
      </Fold>

      <View style={[styles.card, styles.quoteCard]}>
        <Text style={styles.quote}>
          Om Sverige blir angripet kommer vi aldrig att ge upp. All information om att motståndet ska upphöra är falsk.
        </Text>
        <Text style={styles.meta}>Ur broschyren Om krisen eller kriget kommer</Text>
      </View>
    </>
  );
}

// ---- Vatten och hygien, Läkemedel och omsorg ---------------------------------------------
function SectionsTab({
  intro,
  sections,
  links,
  children,
}: {
  intro: string;
  sections: PrepSection[];
  links: { title: string; source: string; url: string }[];
  children?: React.ReactNode;
}) {
  const styles = useStyles(makeStyles);
  return (
    <>
      <Text style={styles.lead}>{intro}</Text>
      {sections.map((sec) => (
        <Fold key={sec.title} emoji={sec.emoji} title={sec.title}>
          {sec.points.map((d) => (
            <Text key={d} style={styles.bullet}>{`•  ${d}`}</Text>
          ))}
        </Fold>
      ))}
      {children}
      {links.map((l) => (
        <Pressable
          key={l.url}
          onPress={() => Linking.openURL(l.url)}
          style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel={`Öppna ${l.title}`}
        >
          <View style={styles.flex}>
            <Text style={styles.itemTitle}>{l.title}</Text>
            <Text style={styles.meta}>{l.source}</Text>
          </View>
          <Text style={styles.chevron}>↗</Text>
        </Pressable>
      ))}
    </>
  );
}

function Fold({ emoji, title, children }: { emoji: string; title: string; children: React.ReactNode }) {
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.card}>
      <Pressable onPress={() => setOpen(!open)} style={styles.row} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={[styles.cardTitle, styles.flex]}>{title}</Text>
        <Text style={styles.chevron}>{open ? '−' : '+'}</Text>
      </Pressable>
      {open && children}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  pressed: { opacity: 0.7 },
  infoBar: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  infoButton: { flex: 1, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center', backgroundColor: colors.primarySoft },
  infoDanger: { backgroundColor: colors.danger },
  infoText: { color: colors.primary, fontWeight: '800' },
  infoDangerText: { color: colors.onDanger, fontWeight: '800' },
  tabsScroll: { flexGrow: 0, marginBottom: spacing.md },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4 },
  tab: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, fontSize: 12, fontFamily: fonts.label, textTransform: 'uppercase', letterSpacing: 0.6 },
  tabTextOn: { color: colors.text },
  section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.lg, marginBottom: spacing.sm, fontFamily: fonts.label },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.accent },
  row: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 24, width: 40 },
  cardTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.heading, textTransform: 'uppercase', letterSpacing: 0.3 },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 21 },
  itemTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.primary, fontWeight: '700', marginTop: 2 },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  small: { fontSize: 12, color: colors.muted, marginTop: spacing.sm },
  stepper: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  stepButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  stepButtonText: { fontSize: 22, color: colors.primary, fontWeight: '700' },
  stepValue: { width: 44, textAlign: 'center', fontSize: 18, fontWeight: '800', color: colors.text },
  needsCard: { backgroundColor: colors.successSoft, borderColor: colors.successSoft },
  need: { fontSize: 16, fontWeight: '800', color: colors.text, marginTop: spacing.md },
  needSub: { fontSize: 13, color: colors.text, marginTop: 2, lineHeight: 19 },
  dayRow: { flexDirection: 'row', gap: 8, marginTop: spacing.sm },
  dayChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.border },
  dayChipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayChipText: { color: colors.text, fontWeight: '600' },
  dayChipTextOn: { color: colors.onPrimary },
  lead: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
  phaseNo: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  phaseNoText: { color: colors.onPrimary, fontWeight: '800' },
  phaseWhen: { fontSize: 12, fontWeight: '800', color: colors.primary, letterSpacing: 1 },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.md },
  buttonText: { color: colors.onPrimary, fontSize: 15, fontWeight: '700' },
  signal: { borderTopWidth: 1, borderTopColor: colors.border, marginTop: spacing.md, paddingTop: spacing.md },
  pattern: { fontSize: 13, color: colors.primary, fontWeight: '700', marginTop: 2 },
  subhead: { marginTop: spacing.md },
  quoteCard: { backgroundColor: colors.infoSoft, borderColor: colors.border },
  quote: { fontSize: 16, fontWeight: '800', color: colors.text, lineHeight: 23 },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
});
