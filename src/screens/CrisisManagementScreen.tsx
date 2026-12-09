import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import HelplineList, { callHelpline } from '../components/HelplineList';
import {
  CHILDREN,
  CRISIS_LINES,
  EMPLOYER_PREP,
  HELPER_CARE,
  MYTHS,
  PHASES,
  PRINCIPLES,
  REACTIONS,
  READ_MORE,
  ROLES,
  WARNING_SIGNS,
  WORK_LINES,
  type PhaseId,
  type RoleId,
} from '../data/crisisManagement';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';
import { useEntitlement } from '../access/EntitlementContext';
import { FEATURE_TIER } from '../access/tiers';
import { TierBadge, UpgradePrompt } from '../components/RequireTier';

type Props = StackScreenProps<RootStackParamList, 'Crisis Management'>;

export default function CrisisManagementScreen({ route }: Props) {
  const styles = useStyles(makeStyles);
  const [roleId, setRoleId] = useState<RoleId | null>(route.params?.role ?? null);
  const [phaseId, setPhaseId] = useState<PhaseId>('now');
  const role = ROLES.find((r) => r.id === roleId);
  const phase = role?.phases[phaseId];
  const phaseInfo = PHASES.find((p) => p.id === phaseId)!;
  // Medmänniska och kollega är gratis. Chefens stöd kräver Premium.
  const { allows } = useEntitlement();
  const managerOpen = allows(FEATURE_TIER.crisisManager);
  const managerLocked = roleId === 'manager' && !managerOpen;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}>
      <Pressable
        onPress={() => callHelpline({ title: '112', text: '', tel: '112' })}
        style={({ pressed }) => [styles.urgent, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Ring 112 om någon är skadad eller i fara"
      >
        <Text style={styles.urgentText}>Är någon skadad eller i fara? Ring 112</Text>
      </Pressable>

      <Text style={styles.lead}>
        Efter en olycka, ett dödsfall, hot, våld eller annan svår händelse spelar människorna runt omkring stor roll.
        Välj vem du är, så får du steg för steg vad du kan göra – direkt och i tiden efteråt.
      </Text>

      <Text style={styles.section}>Vem är du?</Text>
      <View accessibilityRole="radiogroup">
        {ROLES.map((r) => {
          const on = r.id === roleId;
          return (
            <Pressable
              key={r.id}
              onPress={() => {
                setRoleId(r.id);
                setPhaseId('now');
              }}
              style={({ pressed }) => [styles.role, on && styles.roleOn, pressed && styles.pressed]}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${r.title}: ${r.who}`}
            >
              <Text style={styles.roleEmoji}>{r.emoji}</Text>
              <View style={styles.flex}>
                <Text style={[styles.roleTitle, on && styles.roleTitleOn]}>{r.title}</Text>
                <Text style={styles.roleWho}>{r.who}</Text>
                {r.id === 'manager' && !managerOpen && <TierBadge tier={FEATURE_TIER.crisisManager} />}
              </View>
              <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
            </Pressable>
          );
        })}
      </View>

      {managerLocked ? (
        <UpgradePrompt tier={FEATURE_TIER.crisisManager} feature="stödet för chefer" />
      ) : role && phase ? (
        <>
          <View style={styles.introBox}>
            <Text style={styles.introText}>{role.intro}</Text>
          </View>

          <View style={styles.phases} accessibilityRole="tablist">
            {PHASES.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => setPhaseId(p.id)}
                style={[styles.phase, phaseId === p.id && styles.phaseOn]}
                accessibilityRole="tab"
                accessibilityState={{ selected: phaseId === p.id }}
              >
                <Text style={[styles.phaseText, phaseId === p.id && styles.phaseTextOn]}>{p.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.meta}>{`${role.title.toUpperCase()} · ${phaseInfo.when.toUpperCase()}`}</Text>
            {phase.steps.map((s, k) => (
              <View key={s.title} style={styles.step}>
                <View style={styles.stepNo}>
                  <Text style={styles.stepNoText}>{String(k + 1)}</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={styles.stepTitle}>{s.title}</Text>
                  <Text style={styles.stepText}>{s.text}</Text>
                </View>
              </View>
            ))}
          </View>

          {phase.say && (
            <View style={[styles.card, styles.sayCard]}>
              <Text style={styles.boxTitle}>💬 Du kan säga</Text>
              {phase.say.map((t) => (
                <Text key={t} style={styles.quote}>{t}</Text>
              ))}
            </View>
          )}
          {phase.avoid && (
            <View style={[styles.card, styles.avoidCard]}>
              <Text style={styles.boxTitle}>✋ Undvik</Text>
              {phase.avoid.map((t) => (
                <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
              ))}
            </View>
          )}

          {role.id === 'manager' && (
            <Fold title="Förbered er i förväg" emoji="📋" subtitle="Det kräver Arbetsmiljöverket (AFS 2023:2)">
              {EMPLOYER_PREP.map((t) => (
                <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
              ))}
            </Fold>
          )}
        </>
      ) : (
        <Text style={styles.hint}>Välj ett alternativ ovan för att se stegen.</Text>
      )}

      <Text style={styles.section}>Bra att veta för alla</Text>

      <Fold title="Grunden i krisstöd" emoji="🧱" subtitle="Fem saker som hjälper efter svåra händelser">
        {PRINCIPLES.map((p) => (
          <View key={p.title} style={styles.principle}>
            <Text style={styles.principleEmoji}>{p.emoji}</Text>
            <View style={styles.flex}>
              <Text style={styles.stepTitle}>{p.title}</Text>
              <Text style={styles.stepText}>{p.text}</Text>
            </View>
          </View>
        ))}
      </Fold>

      <Fold title="Vanliga reaktioner" emoji="🌧️" subtitle="Normala reaktioner på något onormalt">
        {REACTIONS.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
        <Text style={styles.note}>Reaktionerna kan komma direkt eller långt senare. Hos de flesta avtar de med tiden.</Text>
      </Fold>

      <Fold title="Varningstecken – sök hjälp" emoji="🚨" subtitle="När stödet från omgivningen inte räcker" danger>
        {WARNING_SIGNS.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
        <Text style={styles.note}>Kontakta vårdcentralen, företagshälsovården eller ring 1177. Vid akut fara: ring 112.</Text>
      </Fold>

      <Fold title="När barn är drabbade" emoji="🧸" subtitle="Barn reagerar ofta annorlunda än vuxna">
        {CHILDREN.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
      </Fold>

      <Fold title="Ta hand om dig själv" emoji="🫶" subtitle="Den som hjälper behöver också stöd">
        {HELPER_CARE.map((t) => (
          <Text key={t} style={styles.bullet}>{`•  ${t}`}</Text>
        ))}
      </Fold>

      <Fold title="Myter och fakta" emoji="💡" subtitle="Vanliga missuppfattningar">
        {MYTHS.map((m) => (
          <View key={m.myth} style={styles.myth}>
            <Text style={styles.mythText}>{`Myt: ${m.myth}`}</Text>
            <Text style={styles.stepText}>{m.fact}</Text>
          </View>
        ))}
      </Fold>

      <Text style={styles.section}>Vidare hjälp och bearbetning</Text>
      <Text style={styles.sub}>Hit kan den drabbade – och du som stöttar – vända sig för samtal och fortsatt hjälp.</Text>
      <HelplineList lines={CRISIS_LINES} tone="calm" />

      {role && role.id !== 'fellow' && (
        <>
          <Text style={styles.section}>På arbetsplatsen</Text>
          <HelplineList lines={WORK_LINES} tone="calm" />
        </>
      )}

      <Text style={styles.section}>Läs mer</Text>
      {READ_MORE.map((l) => (
        <Pressable
          key={l.url}
          onPress={() => Linking.openURL(l.url)}
          style={({ pressed }) => [styles.card, styles.link, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel={`Öppna ${l.title}`}
        >
          <View style={styles.flex}>
            <Text style={styles.stepTitle}>{l.title}</Text>
            <Text style={styles.meta}>{l.source}</Text>
          </View>
          <Text style={styles.chevron}>↗</Text>
        </Pressable>
      ))}

      <Text style={styles.footer}>
        Råden bygger på Socialstyrelsen, 1177 och Arbetsmiljöverket. De ersätter inte professionellt krisstöd eller vård.
      </Text>
    </ScrollView>
  );
}

function Fold({
  title,
  emoji,
  subtitle,
  danger,
  children,
}: {
  title: string;
  emoji: string;
  subtitle: string;
  danger?: boolean;
  children: React.ReactNode;
}) {
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState(false);
  return (
    <View style={[styles.card, danger && styles.dangerCard]}>
      <Pressable onPress={() => setOpen(!open)} style={styles.head} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <Text style={styles.foldEmoji}>{emoji}</Text>
        <View style={styles.flex}>
          <Text style={styles.stepTitle}>{title}</Text>
          <Text style={styles.foldSub}>{subtitle}</Text>
        </View>
        <Text style={styles.chevron}>{open ? '−' : '+'}</Text>
      </Pressable>
      {open && <View style={styles.foldBody}>{children}</View>}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  pressed: { opacity: 0.7 },
  urgent: { backgroundColor: colors.danger, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', marginBottom: spacing.md },
  urgentText: { color: colors.onDanger, fontSize: 16, fontWeight: '800', textAlign: 'center' },
  lead: { fontSize: 15, color: colors.text, lineHeight: 22 },
  section: { fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, marginTop: spacing.lg, marginBottom: spacing.sm, fontFamily: fonts.label },
  sub: { fontSize: 14, color: colors.muted, lineHeight: 20 },
  hint: { fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: spacing.md },
  role: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, borderWidth: 2, borderColor: colors.border, marginBottom: spacing.sm },
  roleOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  roleEmoji: { fontSize: 30, width: 48, textAlign: 'center' },
  roleTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  roleTitleOn: { color: colors.primary },
  roleWho: { fontSize: 13, color: colors.muted, marginTop: 2 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginLeft: spacing.sm },
  radioOn: { borderColor: colors.primary },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  introBox: { backgroundColor: colors.surface, borderLeftWidth: 4, borderLeftColor: colors.primary, borderRadius: radius.sm, padding: spacing.md, marginTop: spacing.md },
  introText: { fontSize: 14, color: colors.text, lineHeight: 21 },
  phases: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginVertical: spacing.md },
  phase: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  phaseOn: { backgroundColor: colors.surface },
  phaseText: { color: colors.primary, fontWeight: '600', fontSize: 12, textAlign: 'center' },
  phaseTextOn: { color: colors.text, fontWeight: '800' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, borderTopWidth: 4, borderTopColor: colors.info },
  dangerCard: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  sayCard: { backgroundColor: colors.successSoft, borderColor: colors.border },
  avoidCard: { backgroundColor: colors.dangerSoft, borderColor: colors.dangerLine },
  meta: { fontSize: 12, color: colors.primary, fontWeight: '700', letterSpacing: 0.5 },
  step: { flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.md },
  stepNo: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md, marginTop: 1 },
  stepNoText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  stepTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  stepText: { fontSize: 14, color: colors.muted, lineHeight: 21, marginTop: 3 },
  boxTitle: { fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: 4 },
  quote: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6, fontStyle: 'italic' },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
  note: { fontSize: 13, color: colors.muted, marginTop: spacing.md, lineHeight: 19, fontStyle: 'italic' },
  head: { flexDirection: 'row', alignItems: 'center' },
  foldEmoji: { fontSize: 24, width: 40 },
  foldSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  foldBody: { marginTop: spacing.sm },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  principle: { flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.md },
  principleEmoji: { fontSize: 22, width: 36 },
  myth: { marginTop: spacing.md },
  mythText: { fontSize: 15, fontWeight: '700', color: colors.dangerText },
  link: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 18 },
});
