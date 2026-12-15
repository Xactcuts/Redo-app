import React, { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { ARTICLES, CATEGORIES, VIDEO_SOURCES, readingMinutes, type Article, type Category } from '../data/articles';
import { isFreeArticle } from '../data/freeArticles';
import { FEATURE_TIER } from '../access/tiers';
import { useEntitlement } from '../access/EntitlementContext';
import RequireTier, { LockedLinkHint, TierBadge, UpgradePrompt } from '../components/RequireTier';
import type { RootStackParamList } from '../navigation/types';
import { type Colors, radius, spacing, fonts } from '../theme';
import { useStyles } from '../ThemeContext';

type Props = StackScreenProps<RootStackParamList, 'Educational Resources'>;
type Tab = 'articles' | 'videos';

export default function EducationalResourcesScreen({ navigation, route }: Props) {
  const styles = useStyles(makeStyles);
  const { allows } = useEntitlement();
  // Artiklarna som länkas från Psykisk ohälsa är gratis, övriga kräver Premium (FEATURE_TIER.articles).
  const articleOpen = (a: Article) => isFreeArticle(a.id) || allows(FEATURE_TIER.articles);
  const [tab, setTab] = useState<Tab>('articles');
  const [category, setCategory] = useState<Category | null>(null);
  // Kan öppnas direkt på en artikel, t.ex. från avsnittet Psykisk ohälsa.
  const [article, setArticle] = useState<Article | null>(
    () => ARTICLES.find((a) => a.id === route?.params?.articleId) ?? null,
  );
  useEffect(() => {
    navigation.setOptions({ title: article ? 'Artikel' : 'Lär dig mer' });
  }, [article, navigation]);

  const list = category ? ARTICLES.filter((a) => a.category === category) : ARTICLES;

  if (article) {
    const tool = article.tool;
    return (
      // Ny key per artikel → vyn börjar alltid längst upp.
      <ScrollView key={article.id} style={styles.screen} contentContainerStyle={styles.scroll}>
        <Text style={styles.articleEmoji}>{article.emoji}</Text>
        <Text style={styles.articleTitle}>{article.title}</Text>
        <Text style={styles.meta}>{`${CATEGORIES.find((c) => c.key === article.category)?.label} · ${readingMinutes(article)} min läsning`}</Text>
        {articleOpen(article) ? (
          <>
            {article.body.map((p) => (
              <Text key={p} style={styles.paragraph}>{p}</Text>
            ))}
            {tool && (
              <Pressable
                onPress={() => (navigation.navigate as (r: string, p?: object) => void)(tool.route, tool.params)}
                style={({ pressed }) => [styles.toolCard, pressed && styles.pressed]}
                accessibilityRole="button"
              >
                <View style={styles.flex}>
                  <Text style={styles.toolText}>{tool.label}</Text>
                  <LockedLinkHint route={tool.route} />
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            )}
          </>
        ) : (
          <View style={styles.locked}>
            <UpgradePrompt tier={FEATURE_TIER.articles} feature="artikeln" />
          </View>
        )}
        <Text style={styles.disclaimer}>
          Texterna är allmän information och ersätter inte vård. Läs mer på 1177.se eller kontakta din vårdcentral.
        </Text>
        <Pressable onPress={() => setArticle(null)} style={styles.back} accessibilityRole="button">
          <Text style={styles.backText}>← Alla artiklar</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView key="list" style={styles.screen} contentContainerStyle={styles.scroll}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {([['articles', '📚 Artiklar'], ['videos', '🎬 Videor']] as const).map(([key, label]) => (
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
      </View>

      {tab === 'articles' ? (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {[{ key: null, label: 'Alla' } as const, ...CATEGORIES].map((c) => {
              const on = category === c.key;
              return (
                <Pressable
                  key={c.label}
                  onPress={() => setCategory(c.key)}
                  style={[styles.chip, on && styles.chipOn]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`Visa ${c.label}`}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{c.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          {list.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => setArticle(a)}
              style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={articleOpen(a) ? a.title : `${a.title} – kräver Premium`}
            >
              <Text style={styles.emoji}>{a.emoji}</Text>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>{a.title}</Text>
                <Text style={styles.cardText}>{a.summary}</Text>
                <Text style={styles.metaSmall}>{`${readingMinutes(a)} min`}</Text>
                {!articleOpen(a) && <TierBadge tier={FEATURE_TIER.articles} />}
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
        </>
      ) : (
        <RequireTier tier={FEATURE_TIER.articles} feature="videorna">
          <Text style={styles.intro}>
            Filmer och program från organisationer du kan lita på. Länkarna öppnas i webbläsaren.
          </Text>
          {VIDEO_SOURCES.map((v) => (
            <Pressable
              key={v.title}
              onPress={() => Linking.openURL(v.url)}
              style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
              accessibilityRole="link"
              accessibilityLabel={`Öppna ${v.title}`}
            >
              <Text style={styles.emoji}>▶️</Text>
              <View style={styles.flex}>
                <Text style={styles.cardTitle}>{v.title}</Text>
                <Text style={styles.metaSmall}>{v.source}</Text>
                <Text style={styles.cardText}>{v.text}</Text>
              </View>
              <Text style={styles.chevron}>↗</Text>
            </Pressable>
          ))}
        </RequireTier>
      )}
    </ScrollView>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  tabs: { flexDirection: 'row', backgroundColor: colors.primarySoft, borderRadius: 999, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  tabOn: { backgroundColor: colors.surface },
  tabText: { color: colors.primary, fontWeight: '600', fontSize: 14 },
  tabTextOn: { color: colors.text, fontWeight: '700' },
  chips: { gap: 8, paddingBottom: spacing.md },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, color: colors.text, fontWeight: '600' },
  chipTextOn: { color: colors.onPrimary },
  intro: { fontSize: 15, color: colors.muted, lineHeight: 22, marginBottom: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  emoji: { fontSize: 28, width: 46 },
  cardTitle: { fontSize: 18, color: colors.text, fontFamily: fonts.headingSoft },
  cardText: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
  metaSmall: { fontSize: 12, color: colors.primary, marginTop: 4, fontWeight: '600' },
  chevron: { fontSize: 22, color: colors.primary, marginLeft: spacing.sm },
  pressed: { opacity: 0.7 },
  articleEmoji: { fontSize: 52 },
  articleTitle: { fontSize: 26, fontWeight: '800', color: colors.text, marginTop: spacing.sm, lineHeight: 32 },
  meta: { fontSize: 13, color: colors.muted, marginTop: 6, marginBottom: spacing.sm },
  paragraph: { fontSize: 17, color: colors.text, lineHeight: 27, marginTop: spacing.md },
  toolCard: {
    flexDirection: 'row', alignItems: 'center', marginTop: spacing.xl, backgroundColor: colors.primarySoft,
    borderRadius: radius.md, padding: spacing.md,
  },
  toolText: { fontSize: 16, fontWeight: '700', color: colors.primary },
  disclaimer: { fontSize: 12, color: colors.muted, marginTop: spacing.lg, lineHeight: 18 },
  locked: { marginTop: spacing.lg },
  back: { alignSelf: 'center', padding: spacing.sm, marginTop: spacing.md },
  backText: { color: colors.primary, fontWeight: '600', fontSize: 15 },
});
