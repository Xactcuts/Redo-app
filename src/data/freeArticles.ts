// Vilka artiklar i Lär dig mer som är gratis (beslut 2026-12-15, gren tier-split).
//
// Artiklar som länkas från ett ämne i Psykisk ohälsa (`articleId` i TOPICS) är gratis, eftersom Psykisk ohälsa
// är gratis och aldrig får leda till en låst artikel. Övriga artiklar och videorna kräver Premium
// (FEATURE_TIER.articles). Listan räknas fram, så en ny artikellänk i ett ämne blir gratis automatiskt.
import { TOPICS } from './conditions';

export const FREE_ARTICLE_IDS: readonly string[] = [...new Set(TOPICS.flatMap((t) => (t.articleId ? [t.articleId] : [])))];

export const isFreeArticle = (id: string) => FREE_ARTICLE_IDS.includes(id);
