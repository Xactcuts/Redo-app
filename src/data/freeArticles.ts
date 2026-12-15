// Vilka artiklar i Lär dig mer som är gratis (beslut 2026-12-15, gren tier-split).
//
// Artiklar som länkas från ett ämne i Psykisk ohälsa (`articleId` i TOPICS) är gratis, eftersom Psykisk ohälsa
// är gratis och aldrig får leda till en låst artikel. Den delen räknas fram, så en ny artikellänk i ett ämne
// blir gratis automatiskt. Dessutom är artiklarna i EXTRA_FREE_ARTICLE_IDS gratis. Övriga artiklar (i dag bara
// självkänsla) och videorna kräver Premium (FEATURE_TIER.articles).
import { TOPICS } from './conditions';

/** Gratis utan att länkas från ett ämne: terapi, när du ska söka hjälp och att stötta någon (beslut 2026-12-15). */
export const EXTRA_FREE_ARTICLE_IDS: readonly string[] = ['therapy', 'whenhelp', 'support'];

export const FREE_ARTICLE_IDS: readonly string[] = [
  ...new Set([...TOPICS.flatMap((t) => (t.articleId ? [t.articleId] : [])), ...EXTRA_FREE_ARTICLE_IDS]),
];

export const isFreeArticle = (id: string) => FREE_ARTICLE_IDS.includes(id);
