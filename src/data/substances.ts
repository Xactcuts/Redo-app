// Substanser att logga. Alkohol räknas i standardglas (12 g alkohol).
export const SUBSTANCES = [
  { key: 'alcohol', label: 'Alkohol', emoji: '🍷', unit: 'standardglas', unitOne: 'standardglas' },
  { key: 'cannabis', label: 'Cannabis', emoji: '🌿', unit: 'tillfällen', unitOne: 'tillfälle' },
  { key: 'nicotine', label: 'Nikotin', emoji: '🚬', unit: 'tillfällen', unitOne: 'tillfälle' },
  { key: 'other', label: 'Annat', emoji: '💊', unit: 'tillfällen', unitOne: 'tillfälle' },
] as const;

export type SubstanceKey = (typeof SUBSTANCES)[number]['key'];
export const substanceFor = (key: string) => SUBSTANCES.find((s) => s.key === key);

export const STANDARD_GLASS_INFO =
  '1 standardglas ≈ 33 cl starköl, 12–15 cl vin eller 4 cl sprit.';

// Socialstyrelsens riktmärke för riskbruk (2020): 10 standardglas i veckan eller mer,
// eller 4 standardglas eller fler vid samma tillfälle.
export const WEEKLY_RISK_LIMIT = 10;
export const OCCASION_RISK_LIMIT = 4;
