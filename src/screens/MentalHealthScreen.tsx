import React, { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { isRouteShown } from '../auth/accounts';
import HelplineList, { callHelpline } from '../components/HelplineList';
import { LockedLinkHint } from '../components/RequireTier';
import { ARTICLES, type ToolLink } from '../data/articles';
import { CARE_PATH, GENERAL_SOURCES, TOPICS, type Topic } from '../data/conditions';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Mental Health'>;

export default function MentalHealthScreen({ route, navigation }: Props) {
  const styles = useStyles(makeStyles);
  const [topicId, setTopicId] = useState<string | null>(route.params?.topic ?? null);
  const topic = TOPICS.find((t) => t.id === topicId) ?? null;

  useEffect(() => {
    navigation.setOptions({ title: topic ? topic.title : 'Psykisk ohälsa' });
  }, [topic, navigation]);

  const go = (link: ToolLink) => (navigation.navigate as (r: string, p?: object) => void)(link.route, link.params);

  return (
    <ScrollView key={topic?.id ?? 'hub'} style={styles.screen} contentContainerStyle={styles.scroll}>
      <UrgentBar onPress={() => navigation.navigate('Crisis Resources')} />
      {topic ? (
        <TopicView topic={topic} onTool={go} onArticle={(id) => navigation.navigate('Educational Resources', { articleId: id })} onBack={() => setTopicId(null)} />
      ) : (
        <>
          <View style={[styles.card, styles.hero]}>
            <Text style={styles.heroTitle}>Psykisk ohälsa</Text>
            <Text style={styles.heroText}>
              Psykisk ohälsa är vanligt och kan drabba alla. Det går att må bättre – och det är aldrig fel att söka hjälp.
              Välj det som liknar det du går igenom.
            </Text>
          </View>

          <Text style={styles.section}>Vad kämpar du med?</Text>
          <View style={styles.grid}>
            {TOPICS.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => setTopicId(t.id)}
                style={({ pressed }) => [styles.tile, t.urgent && styles.tileUrgent, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={t.title}
              >
                <Text style={styles.tileEmoji}>{t.emoji}</Text>
                <Text style={[styles.tileTitle, t.urgent && styles.tileTitleUrgent]}>{t.title}</Text>
                <Text style={styles.tileText}>{t.summary}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.section}>Var kan jag få hjälp?</Text>
          <View style={styles.card}>
            {CARE_PATH.map((c) => (
              <View key={c.title} style={styles.care}>
                <Text style={styles.careEmoji}>{c.emoji}</Text>
                <View style={styles.flex}>
                  <Text style={styles.careTitle}>{c.title}</Text>
                  <Text style={styles.cardText}>{c.text}</Text>
                </View>
              </View>
            ))}
            <View style={styles.row}>
              <Pressable onPress={() => callHelpline({ title: '1177', text: '', tel: '1177' })} style={({ pressed }) => [styles.button, styles.flex, pressed && styles.pressed]} accessibilityRole="button">
                <Text style={styles.buttonText}>Ring 1177</Text>
              </Pressable>
              <View style={styles.gap} />
              <Pressable onPress={() => Linking.openURL('https://www.1177.se')} style={({ pressed }) => [styles.button, styles.buttonSoft, styles.flex, pressed && styles.pressed]} accessibilityRole="link">
                <Text style={styles.buttonSoftText}>1177.se ↗</Text>
              </Pressable>
            </View>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Help Someone')}
            style={({ pressed }) => [styles.card, styles.linkCard, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.careEmoji}>🤝</Text>
            <View style={styles.flex}>
              <Text style={styles.careTitle}>Orolig för någon annan?</Text>
              <Text style={styles.cardText}>Så stöttar du någon som har tankar på att ta sitt liv</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('Educational Resources')}
            style={({ pressed }) => [styles.card, styles.linkCard, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.careEmoji}>📚</Text>
            <View style={styles.flex}>
              <Text style={styles.careTitle}>Lär dig mer</Text>
              <Text style={styles.cardText}>Artiklar om ångest, sömn, sorg, terapi och mer</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
          <Text style={styles.section}>Källor och mer information</Text>
          <View style={styles.card}>
            {GENERAL_SOURCES.map((s) => (
              <Pressable key={s.url} onPress={() => Linking.openURL(s.url)} style={({ pressed }) => [styles.tool, pressed && styles.pressed]} accessibilityRole="link" accessibilityLabel={`Öppna ${s.title}`}>
                <Text style={[styles.toolText, styles.flex]}>{s.title}</Text>
                <Text style={styles.chevron}>↗</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.footer}>
            Texterna är skrivna utifrån bland annat 1177 Vårdguiden och HLR-rådet. Informationen är allmän och ersätter inte en bedömning av vården.
          </Text>
        </>
      )}
    </ScrollView>
  );
}

function UrgentBar({ onPress }: { onPress: () => void }) {
  const styles = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.urgent, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Akut hjälp">
      <Text style={styles.urgentText}>Akut? Ring 112 · Självmordslinjen 90101</Text>
      <Text style={styles.urgentLink}>SOS ›</Text>
    </Pressable>
  );
}

function TopicView({ topic, onTool, onArticle, onBack }: { topic: Topic; onTool: (l: ToolLink) => void; onArticle: (id: string) => void; onBack: () => void }) {
  const styles = useStyles(makeStyles);
  const article = topic.articleId ? ARTICLES.find((a) => a.id === topic.articleId) : undefined;
  // Verktyg som kräver konto (t.ex. Humördagboken) döljs så länge konton saknas (src/auth/accounts.ts).
  const tools = topic.tools.filter((t) => isRouteShown(t.route));
  const hasToolSection = tools.length > 0 || !!article || (topic.extraLinks?.length ?? 0) > 0;
  return (
    <>
      <View style={[styles.card, topic.urgent ? styles.heroUrgent : styles.hero]}>
        <Text style={styles.topicEmoji}>{topic.emoji}</Text>
        <Text style={styles.heroTitle}>{topic.title}</Text>
        {topic.about.map((p) => (
          <Text key={p} style={styles.heroText}>{p}</Text>
        ))}
      </View>

      {topic.urgent && (
        <View style={styles.row}>
          <Pressable onPress={() => callHelpline({ title: '112', text: '', tel: '112' })} style={({ pressed }) => [styles.button, styles.danger, styles.flex, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Ring 112">
            <Text style={[styles.buttonText, styles.onRed]}>Ring 112</Text>
          </Pressable>
          <View style={styles.gap} />
          <Pressable onPress={() => callHelpline({ title: 'Självmordslinjen', text: '', tel: '90101' })} style={({ pressed }) => [styles.button, styles.flex, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Ring Självmordslinjen">
            <Text style={styles.buttonText}>Ring 90101</Text>
          </Pressable>
        </View>
      )}

      {topic.signs.length > 0 && (
        <Section title="Vanliga tecken">
          {topic.signs.map((s) => (
            <Text key={s} style={styles.bullet}>{`• ${s}`}</Text>
          ))}
          <Text style={styles.note}>Att känna igen sig är inte en diagnos – men en bra anledning att ta hand om sig.</Text>
        </Section>
      )}

      {hasToolSection && (
      <Section title="Det här kan du göra nu">
        {tools.map((t) => (
          <Pressable key={t.label} onPress={() => onTool(t)} style={({ pressed }) => [styles.tool, pressed && styles.pressed]} accessibilityRole="button">
            <View style={styles.flex}>
              <Text style={styles.toolText}>{t.label}</Text>
              <LockedLinkHint route={t.route} />
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))}
        {article && (
          <Pressable onPress={() => onArticle(article.id)} style={({ pressed }) => [styles.tool, pressed && styles.pressed]} accessibilityRole="button">
            <Text style={[styles.toolText, styles.flex]}>{`📖 Läs: ${article.title}`}</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
        {topic.extraLinks?.map((l) => (
          <Pressable key={l.url} onPress={() => Linking.openURL(l.url)} style={({ pressed }) => [styles.tool, pressed && styles.pressed]} accessibilityRole="link" accessibilityLabel={`Öppna ${l.title}`}>
            <View style={styles.flex}>
              <Text style={styles.toolText}>{l.title}</Text>
              <Text style={styles.cardText}>{l.text}</Text>
            </View>
            <Text style={styles.chevron}>↗</Text>
          </Pressable>
        ))}
      </Section>
      )}

      {topic.sections?.map((sec) => (
        <Section key={sec.title} title={sec.title}>
          {sec.items.map((s) => (
            <Text key={s} style={styles.bullet}>{sec.items.length > 1 ? `• ${s}` : s}</Text>
          ))}
        </Section>
      ))}

      <Section title="Sök hjälp">
        {topic.seekHelp.map((s) => (
          <Text key={s} style={styles.bullet}>{`• ${s}`}</Text>
        ))}
        {topic.callButtons && (
          <View style={[styles.row, styles.callRow]}>
            <Pressable onPress={() => callHelpline({ title: 'Självmordslinjen', text: '', tel: '90101' })} style={({ pressed }) => [styles.button, styles.flex, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Ring Självmordslinjen 90101">
              <Text style={styles.buttonText}>Ring 90101</Text>
            </Pressable>
            <View style={styles.gap} />
            <Pressable onPress={() => callHelpline({ title: '112', text: '', tel: '112' })} style={({ pressed }) => [styles.button, styles.danger, styles.flex, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel="Ring 112 vid akut fara">
              <Text style={[styles.buttonText, styles.onRed]}>Ring 112</Text>
            </Pressable>
          </View>
        )}
      </Section>

      {(topic.causes.length > 0 || topic.treatment.length > 0 || topic.myths.length > 0 || topic.youth.length > 0 || topic.relatives.length > 0) && (
        <Text style={styles.section}>Fördjupning</Text>
      )}
      {topic.causes.length > 0 && (
        <Expandable emoji="🔍" title="Vad kan bidra?">
          {topic.causes.map((s) => <Text key={s} style={styles.bullet}>{`• ${s}`}</Text>)}
        </Expandable>
      )}
      {topic.treatment.length > 0 && (
        <Expandable emoji="💊" title="Behandling – vad hjälper?">
          {topic.treatment.map((s) => <Text key={s} style={styles.bullet}>{`• ${s}`}</Text>)}
        </Expandable>
      )}
      {topic.myths.length > 0 && (
        <Expandable emoji="💡" title="Myter och fakta">
          {topic.myths.map((m) => (
            <View key={m.myth} style={styles.myth}>
              <Text style={styles.mythQ}>{`Myt: ${m.myth}`}</Text>
              <Text style={styles.mythA}>{m.fact}</Text>
            </View>
          ))}
        </Expandable>
      )}
      {topic.youth.length > 0 && (
        <Expandable emoji="🧒" title="För dig som är ung">
          {topic.youth.map((s) => <Text key={s} style={styles.bullet}>{`• ${s}`}</Text>)}
        </Expandable>
      )}
      {topic.relatives.length > 0 && (
        <Expandable emoji="🫶" title="Om du är anhörig">
          {topic.relatives.map((s) => <Text key={s} style={styles.bullet}>{`• ${s}`}</Text>)}
        </Expandable>
      )}
      <Expandable emoji="📞" title="Stödlinjer" initiallyOpen={topic.urgent}>
        <HelplineList lines={topic.lines} tone="calm" />
      </Expandable>
      <Expandable emoji="📚" title="Läs mer hos">
        {topic.sources.map((s) => (
          <Pressable key={s.url} onPress={() => Linking.openURL(s.url)} style={({ pressed }) => [styles.tool, pressed && styles.pressed]} accessibilityRole="link" accessibilityLabel={`Öppna ${s.title}`}>
            <Text style={[styles.toolText, styles.flex]}>{s.title}</Text>
            <Text style={styles.chevron}>↗</Text>
          </Pressable>
        ))}
      </Expandable>

      <Pressable onPress={onBack} style={styles.back} accessibilityRole="button">
        <Text style={styles.backText}>← Alla områden</Text>
      </Pressable>
    </>
  );
}

function Expandable({ emoji, title, children, initiallyOpen }: { emoji: string; title: string; children: React.ReactNode; initiallyOpen?: boolean }) {
  const styles = useStyles(makeStyles);
  const [open, setOpen] = useState(!!initiallyOpen);
  return (
    <View style={styles.card}>
      <Pressable onPress={() => setOpen((o) => !o)} style={styles.expHead} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={title}>
        <Text style={styles.expEmoji}>{emoji}</Text>
        <Text style={[styles.cardTitle, styles.flex]}>{title}</Text>
        <Text style={styles.chevron}>{open ? '−' : '+'}</Text>
      </Pressable>
      {open && <View style={styles.expBody}>{children}</View>}
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const styles = useStyles(makeStyles);
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  urgent: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.dangerSoft, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: 10, marginBottom: spacing.md },
  urgentText: { flex: 1, color: colors.dangerText, fontWeight: '700', fontSize: 13 },
  urgentLink: { color: colors.dangerText, fontWeight: '800', fontSize: 14 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  hero: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  heroUrgent: { backgroundColor: colors.dangerSoft, borderColor: colors.dangerLine },
  heroTitle: { fontSize: 24, fontWeight: '800', color: colors.text },
  heroText: { fontSize: 15, color: colors.text, lineHeight: 23, marginTop: spacing.sm },
  topicEmoji: { fontSize: 40, marginBottom: spacing.sm },
  section: { fontSize: 17, color: colors.muted, marginTop: spacing.sm, marginBottom: spacing.sm, fontFamily: fonts.headingSoft },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  tile: { width: '48.5%', backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm, minHeight: 128 },
  tileUrgent: { backgroundColor: colors.dangerSoft, borderColor: colors.dangerLine },
  tileEmoji: { fontSize: 28 },
  tileTitle: { fontSize: 15, fontWeight: '800', color: colors.text, marginTop: 6 },
  tileTitleUrgent: { color: colors.dangerText },
  tileText: { fontSize: 12, color: colors.muted, marginTop: 4, lineHeight: 17 },
  cardTitle: { fontSize: 19, color: colors.text, marginBottom: 4, fontFamily: fonts.headingSoft },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 2, lineHeight: 20 },
  bullet: { fontSize: 15, color: colors.text, lineHeight: 23, marginTop: 6 },
  note: { fontSize: 12, color: colors.muted, marginTop: spacing.md, fontStyle: 'italic' },
  tool: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background, borderRadius: radius.md, padding: 14, marginTop: spacing.sm },
  toolText: { fontSize: 15, fontWeight: '700', color: colors.primary },
  care: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.md },
  careEmoji: { fontSize: 24, width: 40 },
  careTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row', marginBottom: spacing.md },
  gap: { width: spacing.sm },
  callRow: { marginTop: spacing.sm, marginBottom: 0 },
  button: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.sm },
  onRed: { color: colors.onDanger },
  buttonText: { color: colors.onPrimary, fontSize: 15, fontWeight: '700' },
  buttonSoft: { backgroundColor: colors.primarySoft },
  buttonSoftText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  danger: { backgroundColor: colors.danger },
  linkCard: { flexDirection: 'row', alignItems: 'center' },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  expHead: { flexDirection: 'row', alignItems: 'center' },
  expEmoji: { fontSize: 20, width: 34 },
  expBody: { marginTop: spacing.sm },
  myth: { marginTop: spacing.md, backgroundColor: colors.background, borderRadius: radius.md, padding: spacing.md },
  mythQ: { fontSize: 14, fontWeight: '700', color: colors.dangerText },
  mythA: { fontSize: 15, color: colors.text, marginTop: 4, lineHeight: 22 },
  back: { alignSelf: 'center', padding: spacing.sm },
  backText: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  footer: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.sm },
  pressed: { opacity: 0.7 },
});
