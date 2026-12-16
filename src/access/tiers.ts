// REDO – nivåer och vilken nivå varje skärm kräver (fas 1 i REDO_PLAN.md).
//
// Rangordning: free < premium < enterprise. En högre nivå innehåller allt i de lägre.
// Nivån Plus togs bort 2026-12-11: allt som krävde Plus kräver nu Premium, och Visselblåsning är gratis.
// Grundprincip: krisstöd, larm och stödlinjer är alltid gratis och kräver aldrig inloggning
// (ALWAYS_FREE). Avvikelser från tabellen i REDO_PLAN.md, beslutade 2026-12-02:
// - Sjöräddning, Håll mig i handen och HLR (även röstguide och hjärtstartare) är gratis,
//   eftersom de används vid nödsituationer.
// - Fjällsäkerhet: fliken Larma är gratis, Före turen och Råd i fjällen kräver Premium.
// - Väder och natur och På vägen ligger i ALWAYS_FREE – råd och 112 vid akuta händelser (beslut 2026-12-02).
// - Nödkortet (ICE Card) ligger i ALWAYS_FREE, eftersom det visas för räddningspersonal (beslut 2026-12-02).
// - Bilen på vintern: fliken Elbil kräver Premium. Rådet om att bli stående med elbil ligger gratis under
//   Om något händer (beslut 2026-12-02).
// - Barn i kris – för vuxna (Parent Support) ligger i ALWAYS_FREE. Råden och stödlinjerna är gratis,
//   bara verktyget Förbered samtalet kräver Premium (beslut 2026-12-02).
// - Självhjälp: andning och jordning är gratis (länkas från krisskärmarna), meditation
//   och muskelavslappning kräver Premium.
// Uppdelning Gratis/Premium (beslut 2026-12-15, gren tier-split): allt i ALWAYS_FREE förblir gratis, och
// Känsloövningar (barn och unga) ligger i ALWAYS_FREE. Familjens krisplan, Hantera stress, Hitta din roll,
// Totalförsvarsplikt, Källkritik och Bedrägerier kräver Premium. Länkar dit från gratisskärmar
// visar LockedLinkHint (src/components/RequireTier.tsx), och skärmen visar UpgradePrompt – aldrig en död länk.
// - Allemansrätten är gratis igen (beslut 2026-12-16). Före turen, Råd i fjällen, Isen/Utrustning och
//   fjällkartan i Friluftsliv kräver fortfarande Premium.
// Lär dig mer: alla artiklar är gratis, bara fliken Videor kräver Premium (FEATURE_TIER.videos).
import type { RootStackParamList } from '../navigation/types';

export type Tier = 'free' | 'premium' | 'enterprise';
export type Route = keyof RootStackParamList;

export const TIERS: Tier[] = ['free', 'premium', 'enterprise'];

export const TIER_RANK: Record<Tier, number> = { free: 0, premium: 1, enterprise: 2 };

export const TIER_LABEL: Record<Tier, string> = { free: 'Gratis', premium: 'Premium', enterprise: 'Företag' };

/** Vad nivån ger – visas i UpgradePrompt och på skärmen Upgrade. Skriv "stöd", aldrig "behandling". */
export const TIER_PERKS: Record<Tier, string> = {
  free: 'Krisstöd, stödlinjer, psykisk ohälsa, stöd för barn och unga, första hjälpen, HLR, hemberedskap, bilen på vintern, visselblåsning och allt som behövs i en akut situation. Alltid gratis.',
  premium:
    'Humördagbok, fler självhjälpsövningar, videor i Lär dig mer, stresshantering, stöd vid ensamhet och konflikter, och Min trygga krets. Beredskap: familjens krisplan, källkritik, bedrägerier, totalförsvarsplikt och hitta din roll. Friluftsliv: fjällkarta, packlistor och råd i fjällen och på isen. För chefer och företagare: hållbart ledarskap, före och efter arbetet och stöd som chef i kris.',
  enterprise: 'Allt i Premium, anpassat för er organisation: egna kontaktvägar och egna moduler. Via avtal med REDO.',
};

/**
 * Nivån Företag visas inte på skärmen Nivåer i gratisversionen (beslut 2026-12-16): larmet blir ett separat
 * erbjudande till företag (grenen enterprise-larm). Nivån finns kvar i koden. Sätt till true när den ska visas.
 */
export const SHOW_ENTERPRISE_TIER = false;

/** Vilken nivå varje skärm kräver. Måste ha en nyckel per skärm i RootStackParamList. */
export const MODULE_TIER: Record<Route, Tier> = {
  Login: 'free',
  Home: 'free',
  Settings: 'free',
  'Privacy Policy': 'free',
  Upgrade: 'free',
  'Crisis Resources': 'free',
  Vulnerability: 'free',
  'Self-Harm': 'free',
  'Mental Health': 'free',
  'Child Support': 'free',
  // Känsloövningar hör till Barn och unga och ligger i ALWAYS_FREE (beslut 2026-12-15).
  'Emotion Exercises': 'free',
  // Lär dig mer: artiklarna är gratis, fliken Videor spärras inne i skärmen (FEATURE_TIER.videos).
  'Educational Resources': 'free',
  'First Aid': 'free',
  CPR: 'free',
  'Home Preparedness': 'free',
  'Winter Car': 'free',
  'Substance Abuse': 'free',
  'Sea Rescue': 'free',
  'Walk Safe': 'free',
  'Help Someone': 'free',
  'ICE Card': 'free',
  'Parent Support': 'free',
  'Natural Hazards': 'free',
  'Road Safety': 'free',
  Situation: 'free',
  'Safe Message': 'free',
  'Home Fire': 'free',
  'Warning Signals': 'free',
  Shelter: 'free',
  'Report Deviation': 'free',
  // Isvett: Om du går igenom och Hjälpa någon är gratis, Isen och Utrustning kräver Premium (FEATURE_TIER.iceSafety).
  'Ice Safety': 'free',
  Lost: 'free',
  'Water Crisis': 'free',
  'Water Site': 'free',
  'Domestic Violence': 'free',
  // Allemansrätten: gratis igen (beslut 2026-12-16).
  'Right Of Access': 'free',
  // Delvis spärrade inne i skärmen (se FEATURE_TIER):
  'Self-Help Exercises': 'free',
  'Mountain Safety': 'free',
  'Crisis Management': 'free',
  // Visselblåsning är gratis och ligger i ALWAYS_FREE (beslut 2026-12-11).
  Whistleblower: 'free',

  'Trail Map': 'premium',
  'Mood Tracking': 'premium',
  // Min trygga krets: Jag är i säkerhet finns alltid gratis på startsidan.
  'Safe Circle': 'premium',
  'Conflict Resolution': 'premium',
  // Stödlinjerna syns alltid – bara verktygen spärras (se INNER_GATED).
  Loneliness: 'premium',
  'Leadership Strategies': 'premium',
  'Work Safety': 'premium',
  // Flyttade från gratis 2026-12-15 (gren tier-split).
  'Family Plan': 'premium',
  'Stress Management': 'premium',
  Volunteering: 'premium',
  'Total Defence': 'premium',
  'Source Criticism': 'premium',
  Scams: 'premium',
  // Larmmodulen (Alarm Center, Alarm Building, Alarm Demo, Enterprise) följer inte med gratisversionen
  // (beslut 2026-12-16). Koden finns på grenen enterprise-larm.
};

/** Får aldrig låsas eller döljas – varken av nivå, betalvägg eller företagsinställning. */
export const ALWAYS_FREE: Route[] = [
  'Crisis Resources',
  'Vulnerability',
  'Self-Harm',
  'Mental Health',
  'Child Support',
  // Känsloövningar: stöd för barn och unga (beslut 2026-12-15).
  'Emotion Exercises',
  'First Aid',
  'CPR',
  'Home Preparedness',
  'Winter Car',
  'Substance Abuse',
  'Sea Rescue',
  'Walk Safe',
  'Help Someone',
  'ICE Card',
  'Natural Hazards',
  'Road Safety',
  'Parent Support',
  // Lägesbild: myndigheternas information vid kris ska alltid gå att nå.
  'Situation',
  // Jag är i säkerhet: beskedet till familjen får aldrig låsas.
  'Safe Message',
  'Home Fire',
  'Warning Signals',
  // Skyddsrum och stanna inne: vad du gör vid VMA och var du söker skydd ska alltid gå att nå (modul 44).
  'Shelter',
  // Gå vilse: råd och 112 när någon har gått vilse ska alltid gå att nå.
  'Lost',
  // Våld i nära relationer: alltid gratis och utan inloggning (REDO_PLAN.md modul 40).
  'Domestic Violence',
  // Vatten i kris: var man hittar vatten vid en störning ska alltid gå att nå (beslut 2026-12-09).
  'Water Crisis',
  'Water Site',
  // Visselblåsning: guiden och den lokala dokumentationen är gratis (beslut 2026-12-11).
  'Whistleblower',
  // Rapportera det som avviker (drönarobservation): att kunna rapportera till Polisen får aldrig låsas.
  // Sparade mottagare som "Skicka till vaktcentralen" blir Enterprise i del 2.
  'Report Deviation',
];

/** Skärmar som kräver en nivå men spärras inne i skärmen, så att stödlinjerna alltid syns. */
export const INNER_GATED: Route[] = ['Loneliness'];

/** Delar inne i skärmar som kräver en högre nivå än skärmen. */
export const FEATURE_TIER = {
  selfHelpMeditation: 'premium',
  selfHelpMuscle: 'premium',
  mountainPrep: 'premium',
  mountainAdvice: 'premium',
  crisisManager: 'premium',
  winterCarEv: 'premium',
  parentPrep: 'premium',
  iceSafety: 'premium',
  // Lär dig mer: alla artiklar är gratis, fliken Videor kräver Premium (beslut 2026-12-15).
  videos: 'premium',
} as const satisfies Record<string, Tier>;

export const atLeast = (tier: Tier, need: Tier) => TIER_RANK[tier] >= TIER_RANK[need];

export const requiredTier = (route: Route): Tier => MODULE_TIER[route] ?? 'free';

/** Har nivån full tillgång till skärmen? Skärmar i ALWAYS_FREE är alltid öppna. */
export function hasAccess(tier: Tier, route: Route) {
  if (ALWAYS_FREE.includes(route)) return true;
  return atLeast(tier, requiredTier(route));
}

export const isTier = (v: unknown): v is Tier => typeof v === 'string' && (TIERS as string[]).includes(v);
