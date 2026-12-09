// Larmmodulen – DEMO. Texter och färger för varje larmtyp.
// Texterna är ett förslag för demonstrationen. En riktig version ska tas fram tillsammans
// med arbetsgivarens säkerhetsansvariga och följa deras rutiner.
import type { Alarm, AlarmType } from './types';

/**
 * Avsändaren som visas i notisen. Neutralt namn – byts mot arbetsgivarens i en riktig version.
 * Kort, så att rubriken "DEMO – Inrymningslarm" får plats på låsskärmen.
 */
export const SENDER = 'Bevakningen';
export const DEMO_LABEL = 'DEMO';

export type AlarmSpec = {
  /** Valet i centralen. */
  label: string;
  /** Stor rubrik överst på larmskärmen – vilken sorts larm det är. */
  headline: string;
  /** Uppmaningen under rubriken. */
  title: string;
  lines: string[];
  /** Rubriken i notisen (efter "DEMO – "). */
  notificationTitle: string;
  background: string;
  text: string;
  accent: string;
  /** Markeringsfärgen i centralen (på ljus bakgrund). */
  centerColor: string;
  /** Mörk skärm med låg ljusstyrka, för att inte synas eller avslöja var man är. */
  dim: boolean;
  /** Vibrera en gång kort när skärmen visas. */
  vibrate: boolean;
  /** Visa knappen "Sätt telefonen på ljudlöst". */
  silenceButton: boolean;
  /** Text på knappen som rapporterar att man är i säkerhet, eller undefined om knappen inte behövs. */
  safeButton?: string;
};

const SHELTER_LINES = ['Lås och barrikadera dörren.', 'Håll dig borta från dörrar och fönster.', 'Var tyst.'];

export const ALARM_SPECS: Record<AlarmType, AlarmSpec> = {
  shelter: {
    label: 'Sök skydd',
    headline: 'INRYMNINGSLARM',
    title: 'INRYMNING – Sök skydd.',
    lines: SHELTER_LINES,
    notificationTitle: 'Inrymningslarm',
    background: '#000000',
    text: '#BDBDBD',
    accent: '#B3443A',
    centerColor: '#B3443A',
    dim: true,
    vibrate: true,
    silenceButton: true,
    safeButton: 'Jag är i säkerhet',
  },
  evacuate: {
    label: 'Utrym',
    headline: 'UTRYMNINGSLARM',
    title: 'UTRYMNING – Lämna byggnaden.',
    lines: [
      'Gå lugnt ut genom närmaste säkra utgång.',
      'Använd inte hissen.',
      'Gå till återsamlingsplatsen och vänta på besked.',
    ],
    notificationTitle: 'Utrymningslarm',
    background: '#A84B00',
    text: '#FFFFFF',
    accent: '#FFD7B0',
    centerColor: '#A84B00',
    dim: false,
    vibrate: true,
    silenceButton: false,
    safeButton: 'Jag har lämnat byggnaden',
  },
  allClear: {
    label: 'Faran över',
    headline: 'FARAN ÖVER',
    title: 'Faran är över.',
    lines: [
      'Du kan lämna ditt skydd.',
      'Följ anvisningar från din chef eller bevakningen.',
      'Behöver du prata med någon efteråt – vänd dig till din chef eller företagshälsovården.',
    ],
    notificationTitle: 'Faran över',
    background: '#E4F3E9',
    text: '#1E4D2E',
    accent: '#2E7D4F',
    centerColor: '#2E7D4F',
    dim: false,
    vibrate: false,
    silenceButton: false,
  },
  drill: {
    label: 'Övning',
    headline: 'ÖVNING – INRYMNINGSLARM',
    title: 'ÖVNING – Sök skydd.',
    lines: [...SHELTER_LINES, 'Detta är en övning.'],
    notificationTitle: 'Övning: inrymningslarm',
    background: '#0B0B12',
    text: '#BDBDBD',
    accent: '#C9A227',
    centerColor: '#7A5C00',
    dim: true,
    vibrate: true,
    silenceButton: true,
    safeButton: 'Jag är i säkerhet',
  },
};

/** Rubriken i notisen. Börjar alltid med DEMO, så att den aldrig kan tas för ett riktigt larm. */
export const notificationTitle = (type: AlarmType) => `${DEMO_LABEL} – ${ALARM_SPECS[type].notificationTitle}`;

export function notificationBody(alarm: Pick<Alarm, 'type' | 'message' | 'building' | 'place'>) {
  const spec = ALARM_SPECS[alarm.type];
  const where = [alarm.building, alarm.place].filter(Boolean).join(', ');
  const msg = alarm.message?.trim();
  const extra = msg ? (/[.!?]$/.test(msg) ? msg : `${msg}.`) : '';
  return [spec.title, where ? `${where}.` : '', extra, spec.lines[0], 'Tryck för att öppna.'].filter(Boolean).join(' ');
}

/** "Inrymningslarm till Ekbackens skola – 46 mottagare. Skicka?" */
export const confirmText = (type: AlarmType, names: string, recipients: number) =>
  `${ALARM_SPECS[type].notificationTitle} till ${names} – ${recipients} mottagare. Skicka?`;

/** Vad centralen visar efter utskicket. */
export function resultText(names: string, recipients: number, phoneBuildings: string, delayS: number) {
  const sent = `Skickat till ${names} – ${recipients} mottagare (simulerat).`;
  if (!phoneBuildings) return `${sent} Den här telefonen berördes inte.`;
  const when = delayS === 0 ? 'nu' : `om ${delayS} sekunder`;
  return `${sent} Den här telefonen tillhör ${phoneBuildings} – larmet visas här ${when}.`;
}
