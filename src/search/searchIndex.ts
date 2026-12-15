// Sökningen på startsidan. Allt sker lokalt i telefonen: inget sparas och inget skickas.
//
// Indexet byggs av befintliga data – skärmarna på startsidan (TOOL_GROUPS), ämnena i Psykisk ohälsa (TOPICS),
// väderhändelserna (HAZARDS), guiderna i Första hjälpen, artiklarna och stödlinjerna (LINES) – plus flikarna,
// de extra skärmarna och sökorden i src/data/searchExtras.ts. En ny modul på startsidan kommer med automatiskt.
import { FEATURE_TIER, atLeast, hasAccess, requiredTier, type Route, type Tier } from '../access/tiers';
import { ARTICLES } from '../data/articles';
import { TOPICS } from '../data/conditions';
import { isFreeArticle } from '../data/freeArticles';
import { BODY_GUIDES, GUIDES } from '../data/firstAid';
import { HAZARDS } from '../data/naturalHazards';
import {
  CRISIS_LINE_KEYS,
  CRISIS_ROUTES,
  CRISIS_TOPICS,
  CRISIS_WORDS,
  DV_WORDS,
  EXTRA_SCREENS,
  HAZARD_KEYWORDS,
  LINE_KEYWORDS,
  SCREEN_KEYWORDS,
  SECTIONS,
  TOPIC_KEYWORDS,
  type FeatureKey,
} from '../data/searchExtras';
import { LINES, helplineLine, type Helpline } from '../data/support';
import { TOOL_GROUPS } from '../data/toolGroups';
import { allowedTypos, digits, norm, tokens, typoDistance } from './normalize';

export type SearchKind = 'screen' | 'topic' | 'section' | 'line';

export const KIND_LABEL: Record<SearchKind, string> = {
  screen: 'Skärm',
  topic: 'Psykisk ohälsa',
  section: 'Avsnitt',
  line: 'Stödlinje',
};

/** Vid lika poäng: skärmar först, sedan tillstånd, avsnitt och stödlinjer. */
const KIND_ORDER: Record<SearchKind, number> = { screen: 0, topic: 1, section: 2, line: 3 };

export const MIN_CHARS = 2;
export const MAX_HITS = 25;

export type SearchEntry = {
  id: string;
  kind: SearchKind;
  title: string;
  text: string;
  emoji?: string;
  route?: Route;
  params?: object;
  /** Stödlinje: ett tryck ringer (frågar först), i stället för att öppna en skärm. */
  line?: Helpline;
  feature?: FeatureKey;
  /** Krisinnehåll: tillägg vid krisord, aldrig låst. */
  crisis: boolean;
  /** Våld i nära relationer och Kvinnofridslinjen – styrs av diskret läge. */
  dv: boolean;
  nTitle: string;
  titleTokens: string[];
  nKeywords: string[];
  keywordTokens: string[];
  nText: string;
  tel: string;
};

type RawEntry = Omit<SearchEntry, 'crisis' | 'dv' | 'nTitle' | 'titleTokens' | 'nKeywords' | 'keywordTokens' | 'nText' | 'tel'> & {
  keywords?: string[];
  crisis?: boolean;
  dv?: boolean;
};

function prepare(r: RawEntry): SearchEntry {
  const { keywords = [], ...rest } = r;
  const nKeywords = keywords.map(norm).filter(Boolean);
  return {
    ...rest,
    crisis: !!r.crisis || (!!r.route && CRISIS_ROUTES.includes(r.route)),
    dv: !!r.dv || r.route === 'Domestic Violence',
    nTitle: norm(r.title),
    titleTokens: tokens(r.title),
    nKeywords,
    keywordTokens: nKeywords.flatMap((k) => k.split(' ')),
    nText: norm(r.text),
    tel: r.line?.tel ? digits(r.line.tel) : '',
  };
}

export function buildIndex(): SearchEntry[] {
  const raw: RawEntry[] = [];
  for (const g of TOOL_GROUPS) {
    for (const t of g.tools) {
      raw.push({ id: `screen:${t.route}`, kind: 'screen', title: t.title, text: `${g.title} · ${t.text}`, emoji: t.emoji, route: t.route, keywords: SCREEN_KEYWORDS[t.route] });
    }
  }
  for (const s of EXTRA_SCREENS) {
    raw.push({ id: `screen:${s.route}`, kind: 'screen', title: s.title, text: s.text ?? '', emoji: s.emoji, route: s.route, keywords: s.keywords });
  }
  for (const t of TOPICS) {
    raw.push({
      id: `topic:${t.id}`,
      kind: 'topic',
      title: t.title,
      text: t.summary,
      emoji: t.emoji,
      route: 'Mental Health',
      params: { topic: t.id },
      keywords: TOPIC_KEYWORDS[t.id],
      crisis: CRISIS_TOPICS.includes(t.id),
    });
  }
  for (const s of SECTIONS) {
    raw.push({ id: `section:${s.route}:${JSON.stringify(s.params ?? {})}`, kind: 'section', title: s.title, text: s.text ?? '', emoji: s.emoji, route: s.route, params: s.params, keywords: s.keywords, feature: s.feature });
  }
  for (const h of HAZARDS) {
    raw.push({ id: `hazard:${h.id}`, kind: 'section', title: h.title, text: 'Väder och natur', emoji: h.emoji, route: 'Natural Hazards', params: { hazard: h.id }, keywords: HAZARD_KEYWORDS[h.id] });
  }
  for (const [tab, list] of [['guides', GUIDES], ['body', BODY_GUIDES]] as const) {
    for (const g of list) {
      raw.push({ id: `guide:${g.title}`, kind: 'section', title: g.title, text: 'Första hjälpen', emoji: g.emoji, route: 'First Aid', params: { tab, guide: g.title } });
    }
  }
  for (const a of ARTICLES) {
    // Artiklar som inte länkas från Psykisk ohälsa kräver Premium (FEATURE_TIER.articles).
    const feature = isFreeArticle(a.id) ? undefined : 'articles';
    raw.push({ id: `article:${a.id}`, kind: 'section', title: a.title, text: `Lär dig mer · ${a.summary}`, emoji: a.emoji, route: 'Educational Resources', params: { articleId: a.id }, feature });
  }
  for (const [key, h] of Object.entries(LINES) as [keyof typeof LINES, Helpline][]) {
    raw.push({
      id: `line:${key}`,
      kind: 'line',
      title: h.title,
      text: helplineLine(h),
      line: h,
      keywords: LINE_KEYWORDS[key],
      crisis: CRISIS_LINE_KEYS.includes(key),
      dv: key === 'kvinnofrid',
    });
  }
  return raw.map(prepare);
}

let cached: SearchEntry[] | null = null;
/** Indexet byggs första gången någon söker och återanvänds sedan. */
export const searchIndex = () => (cached ??= buildIndex());

const startsWord = (hay: string, w: string) => ` ${hay}`.includes(` ${w}`);
const isWord = (hay: string, w: string) => ` ${hay} `.includes(` ${w} `);

/**
 * Finns något av orden i frågan? Ord och fraser med minst 5 tecken får matcha början av ett ord
 * ("självmord" i "självmordstankar"), kortare måste vara hela ord ("akut", "våld", "112").
 * Enstaka ord med minst 6 tecken tål ett stavfel.
 */
export function matchesAny(query: string, words: string[]): boolean {
  const q = norm(query);
  if (!q) return false;
  const qt = q.split(' ');
  return words.some((word) => {
    const w = norm(word);
    if (w.length >= 5 ? startsWord(q, w) : isWord(q, w)) return true;
    return !w.includes(' ') && w.length >= 6 && qt.some((t) => typoDistance(t, w, 1) <= 1);
  });
}

const ALL_CRISIS_WORDS = Object.values(CRISIS_WORDS).flat();
export const isCrisisQuery = (query: string) => matchesAny(query, ALL_CRISIS_WORDS);
export const hasDvWord = (query: string) => matchesAny(query, DV_WORDS);

export const isSearching = (query: string) => norm(query).replace(/ /g, '').length >= MIN_CHARS;

/** Alla ord i frågan finns i `words` – som början av ett ord eller med tillåtna stavfel. */
function fuzzyAll(qt: string[], words: string[]) {
  return qt.every((t) => {
    const max = allowedTypos(t);
    return words.some(
      (w) =>
        w.startsWith(t) ||
        (max > 0 && (typoDistance(t, w, max) <= max || (w.length > t.length && typoDistance(t, w.slice(0, t.length), max) <= max))),
    );
  });
}

/** Poäng för en post: exakt titel 100, titeln börjar med frågan 90 … träff i undertexten 20. 0 = ingen träff. */
function scoreEntry(e: SearchEntry, q: string, qt: string[]): number {
  if (e.nTitle === q) return 100;
  if (e.nTitle.startsWith(q)) return 90;
  if (startsWord(e.nTitle, q)) return 80;
  if (e.nKeywords.includes(q)) return 75;
  if (e.nKeywords.some((k) => startsWord(k, q))) return 70;
  if (qt.length > 1 && qt.every((t) => [...e.titleTokens, ...e.keywordTokens].some((w) => w.startsWith(t)))) return 65;
  if (q.length >= 3 && e.nTitle.includes(q)) return 60;
  if (q.length >= 3 && e.nKeywords.some((k) => k.includes(q))) return 55;
  if (fuzzyAll(qt, e.titleTokens)) return 45;
  if (e.keywordTokens.length && fuzzyAll(qt, e.keywordTokens)) return 40;
  if (q.length >= 3 && startsWord(e.nText, q)) return 20;
  return 0;
}

export type SearchResult = {
  /** Frågan innehåller ett krisord – visa 112 och Hjälplinjen överst. */
  crisis: boolean;
  hits: SearchEntry[];
};

export function search(query: string, opts: { dvHidden?: boolean; index?: SearchEntry[] } = {}): SearchResult {
  if (!isSearching(query)) return { crisis: false, hits: [] };
  const { dvHidden = false, index = searchIndex() } = opts;
  const crisis = isCrisisQuery(query);
  const dvWord = hasDvWord(query);
  const q = norm(query);
  const qt = q.split(' ');
  const qd = digits(query);
  const numeric = /^[\d\s+-]+$/.test(query.trim()) && qd.length >= 3;

  const scored: { e: SearchEntry; s: number; order: number }[] = [];
  index.forEach((e, order) => {
    // Diskret läge: bara på de specifika orden, aldrig som en bredare träff.
    if (e.dv && dvHidden && !dvWord) return;
    let s = numeric ? (e.tel && e.tel.includes(qd) ? (e.tel.startsWith(qd) ? 100 : 80) : 0) : scoreEntry(e, q, qt);
    // Ett specifikt ord om våld visar alltid skärmen och Kvinnofridslinjen (inte varje flik).
    if (!s && dvWord && e.dv && e.kind !== 'section') s = 50;
    if (!s) return;
    if ((crisis && e.crisis) || (dvWord && e.dv)) s += 30;
    scored.push({ e, s, order });
  });
  scored.sort((a, b) => b.s - a.s || KIND_ORDER[a.e.kind] - KIND_ORDER[b.e.kind] || a.order - b.order);
  return { crisis, hits: scored.slice(0, MAX_HITS).map((x) => x.e) };
}

/**
 * Vilken nivå träffen kräver, eller null om den är öppen. Stödlinjer och krisinnehåll är aldrig låsta,
 * och skärmar i ALWAYS_FREE är alltid öppna (hasAccess). En flik kan kräva en högre nivå (FEATURE_TIER).
 */
export function lockedTier(e: SearchEntry, tier: Tier): Tier | null {
  if (e.kind === 'line' || e.crisis) return null;
  if (e.route && !hasAccess(tier, e.route)) return requiredTier(e.route);
  if (e.feature && !atLeast(tier, FEATURE_TIER[e.feature])) return FEATURE_TIER[e.feature];
  return null;
}
