/**
 * @format
 */

import { SHARP_SCREENS, SOFT_SCREENS, toneFor } from '../src/screenTone';
import { ALWAYS_FREE } from '../src/access/tiers';

// Projektet saknar Node-typer – samma sätt som Tiers.test.
const fs = require('fs') as { readFileSync: (file: string, enc: string) => string };
const read = (file: string) => fs.readFileSync(file, 'utf8');
const APP = read('App.tsx');

// Källfilerna för de mjuka skärmarna, plus krisinnehållet som de delar.
const SOFT_FILES = [
  'MentalHealth',
  'Vulnerability',
  'SelfHarm',
  'CrisisResources',
  'Loneliness',
  'ChildSupport',
  'EmotionExercises',
  'SelfHelpExercises',
  'StressManagement',
  'MoodTracking',
  'HelpSomeone',
  'ParentSupport',
  'SubstanceAbuse',
  'ConflictResolution',
  'EducationalResources',
].map((n) => `src/screens/${n}Screen.tsx`).concat('src/components/CrisisContent.tsx');

test('skärmarna i psykisk hälsa och krisstöd använder inte fonts.label och inga versaler', () => {
  for (const file of SOFT_FILES) {
    const src = read(file);
    expect({ file, label: /fonts\.label/.test(src) }).toEqual({ file, label: false });
    expect({ file, upper: src.includes("textTransform: 'uppercase'") }).toEqual({ file, upper: false });
  }
});

test('alla listade skärmar finns, och ingen är både skarp och mjuk', () => {
  for (const r of [...Object.keys(SHARP_SCREENS), ...SOFT_SCREENS]) expect(APP).toContain(`<Stack.Screen name="${r}"`);
  for (const r of SOFT_SCREENS) expect(r in SHARP_SCREENS).toBe(false);
  expect(toneFor('Settings')).toBe('neutral');
  expect(toneFor('Vulnerability')).toBe('soft');
  expect(toneFor('Home Preparedness')).toBe('sharp');
});

test('krisstödets skärmar är mjuka', () => {
  for (const r of ['Crisis Resources', 'Vulnerability', 'Self-Harm', 'Mental Health', 'Child Support'] as const) {
    expect(ALWAYS_FREE).toContain(r);
    expect(toneFor(r)).toBe('soft');
  }
});
