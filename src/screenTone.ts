// Vilken stil varje skärm har (REDO_TEMA.md avsnitt 5).
// - Skarp: beredskap, friluftsliv, första hjälpen och arbete. Rubrik i fonts.heading med versaler,
//   etiketter i fonts.label och en färgad toppkant på korten.
// - Mjuk: psykisk hälsa, krisstöd och barn. fonts.headingSoft utan versaler, och aldrig fonts.label.
// - Neutral: övriga skärmar (inställningar, inloggning, policy, nivåer, larmmodulen) behåller systemtypsnittet.
// Skärmar med fast palett med flit (larmskärmen, Håll mig i handen, fjällkartan) ändras inte inuti –
// bara rubrikraden följer området.
import type { Route } from './access/tiers';
import type { Colors } from './theme';

export type Tone = 'sharp' | 'soft' | 'neutral';

/** Skarpa skärmar och färgen på kortens toppkant. */
export const SHARP_SCREENS: Partial<Record<Route, keyof Colors>> = {
  'Home Preparedness': 'accent',
  'Family Plan': 'accent',
  'Winter Car': 'accent',
  'Natural Hazards': 'accent',
  'Road Safety': 'accent',
  Situation: 'accent',
  'Home Fire': 'accent',
  'Warning Signals': 'accent',
  Shelter: 'accent',
  'Total Defence': 'accent',
  'Source Criticism': 'accent',
  'Report Deviation': 'accent',
  Scams: 'accent',
  Volunteering: 'accent',
  'Water Crisis': 'accent',
  'Water Site': 'accent',
  'Mountain Safety': 'success',
  'Sea Rescue': 'success',
  'Trail Map': 'success',
  'Ice Safety': 'success',
  'Right Of Access': 'success',
  Lost: 'success',
  'First Aid': 'dangerLine',
  CPR: 'dangerLine',
  'ICE Card': 'dangerLine',
  'Walk Safe': 'dangerLine',
  'Leadership Strategies': 'info',
  'Work Safety': 'info',
  'Crisis Management': 'info',
  Whistleblower: 'info',
};

export const SOFT_SCREENS: Route[] = [
  'Mental Health',
  'Vulnerability',
  'Self-Harm',
  'Crisis Resources',
  'Loneliness',
  'Child Support',
  'Emotion Exercises',
  'Self-Help Exercises',
  'Stress Management',
  'Mood Tracking',
  'Help Someone',
  'Parent Support',
  'Substance Abuse',
  'Conflict Resolution',
  'Safe Circle',
  'Domestic Violence',
  'Educational Resources',
];

export function toneFor(route: Route): Tone {
  if (route in SHARP_SCREENS) return 'sharp';
  if (SOFT_SCREENS.includes(route)) return 'soft';
  return 'neutral';
}
