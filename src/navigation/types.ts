import type { AlarmType } from '../alarm/types';
import type { Tier } from '../access/tiers';
import type { OrgCategory } from '../data/volunteering';

export type ExerciseId = 'meditation' | 'breathing' | 'grounding' | 'muscle';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  'Mood Tracking': undefined;
  /** `autostart` startar övningen direkt (panikknappen på startsidan). */
  'Self-Help Exercises': { exercise?: ExerciseId; autostart?: boolean } | undefined;
  'Self-Harm': undefined;
  Loneliness: undefined;
  Vulnerability: { tab?: 'crisis' | 'plan' } | undefined;
  'Substance Abuse': { tab?: 'track' | 'urge' } | undefined;
  'Conflict Resolution': undefined;
  'Stress Management': undefined;
  'Leadership Strategies': undefined;
  'Crisis Resources': undefined;
  'Child Support': { tab?: 'call' | 'chat' | 'net' | 'plan' } | undefined;
  'Emotion Exercises': undefined;
  'Educational Resources': { articleId?: string } | undefined;
  'Mental Health': { topic?: string } | undefined;
  /** `guide` är guidens titel i GUIDES eller BODY_GUIDES – den guiden öppnas och visas (t.ex. från sökningen). */
  'First Aid': { tab?: 'guides' | 'body' | 'videos' | 'exercises' | 'checklists'; guide?: string } | undefined;
  'Help Someone': { tab?: 'suicide' | 'pfa' } | undefined;
  'ICE Card': undefined;
  'Family Plan': undefined;
  'Parent Support': { tab?: 'talk' | 'grief' | 'parent' } | undefined;
  'Natural Hazards': { hazard?: string } | undefined;
  'Road Safety': { tab?: 'accident' | 'wildlife' } | undefined;
  /** `category` visas först, t.ex. från Fjällsäkerhet och Sjöräddning. */
  Volunteering: { category?: OrgCategory } | undefined;
  Situation: undefined;
  /** Jag är i säkerhet – mottagare och position (modul 32). */
  'Safe Message': undefined;
  'Safe Circle': undefined;
  'Home Fire': { tab?: 'fire' | 'prevent' | 'plan' } | undefined;
  'Warning Signals': undefined;
  'Total Defence': undefined;
  'Source Criticism': undefined;
  'Report Deviation': { tab?: 'drone' | 'sea' | 'recruit' } | undefined;
  'Ice Safety': { tab?: 'ice' | 'gear' | 'fall' | 'help' } | undefined;
  'Right Of Access': undefined;
  Lost: { tab?: 'adult' | 'child' } | undefined;
  Scams: undefined;
  'Domestic Violence': { tab?: 'signs' | 'plan' | 'help' | 'children' } | undefined;
  CPR: undefined;
  'Sea Rescue': undefined;
  'Trail Map': undefined;
  // Larmmodulen – DEMO (nås genom att hålla inne rubriken i Inställningar).
  'Alarm Center': undefined;
  'Alarm Demo': { id: string; type: AlarmType; message?: string; building?: string; place?: string };
  'Alarm Building': { buildingId: string };
  'Mountain Safety': { tab?: 'alarm' | 'prep' | 'advice' } | undefined;
  'Walk Safe': undefined;
  'Winter Car': { tab?: 'kit' | 'event' | 'before' | 'ev' } | undefined;
  'Home Preparedness': { tab?: 'list' | 'calc' | 'power' | 'water' | 'care' | 'long' | 'war' } | undefined;
  /** Skyddsrum och stanna inne (REDO_PLAN.md modul 44). */
  Shelter: undefined;
  /** Vatten i kris: startsida med lista eller karta. */
  'Water Crisis': { tab?: 'list' | 'map' } | undefined;
  /** En vattenplats, `id` i vattenplatser.json. */
  'Water Site': { id: string };
  'Work Safety': { tab?: 'before' | 'after' | 'tools' } | undefined;
  'Crisis Management': { role?: 'fellow' | 'colleague' | 'manager' } | undefined;
  Settings: undefined;
  Whistleblower: undefined;
  'Privacy Policy': undefined;
  /** Fas 1: information om nivåerna. `tier` markerar den nivå användaren ville se. */
  Upgrade: { tier?: Tier } | undefined;
};
