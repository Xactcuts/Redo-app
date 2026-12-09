// Röstguide för HLR – logiken bakom det rösten säger.
// Följer appens HLR-guider (cpr.ts): vuxen 30:2, barn 5 inblåsningar och sedan 15:2, takt 110/min.
// Byte av den som trycker varannan minut när ni är flera. Låt någon med medicinsk kunskap granska.
import { CPR_BPM } from './cpr';

export const BEAT_MS = Math.round(60000 / CPR_BPM);
export const LEAD_BEATS = 7; // ca 4 s – tid för introduktionen innan räkningen börjar
export const BREATH_BEATS = 9; // ca 5 s för 2 inblåsningar
export const INITIAL_BREATH_BEATS = 16; // ca 9 s för barnets 5 första inblåsningar
export const SWITCH_BEATS = 6; // ca 3 s för att byta vid bara tryck
export const SWITCH_AFTER_BEATS = Math.round((2 * 60000) / BEAT_MS); // varannan minut

export type VoiceMode = 'adult' | 'child';
export type VoiceConfig = { mode: VoiceMode; handsOnly: boolean; team: boolean };
export type Phase = 'lead' | 'compress' | 'breaths' | 'switch';
export type VoiceState = {
  phase: Phase;
  count: number;
  cycles: number;
  beatsLeft: number;
  beat: number;
  lastSwitch: number;
  switches: number;
  switchPending: boolean;
};
export type Say = { text: string; priority: boolean };

const WORDS = [
  '', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio',
  'elva', 'tolv', 'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitton', 'tjugo',
  'tjugoett', 'tjugotvå', 'tjugotre', 'tjugofyra', 'tjugofem', 'tjugosex', 'tjugosju', 'tjugoåtta', 'tjugonio', 'trettio',
];
export const word = (n: number) => WORDS[n] ?? String(n);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const compressionsFor = (c: VoiceConfig) => (c.mode === 'child' && !c.handsOnly ? 15 : 30);
export const usesBreaths = (c: VoiceConfig) => !c.handsOnly;

// ---- Det rösten säger före och under HLR -------------------------------------------------

export type IntroStep = { id: string; title: string; text: string; speak: string; next: string };

export function introSteps(mode: VoiceMode): IntroStep[] {
  const child = mode === 'child';
  return [
    {
      id: 'check',
      title: 'Är personen vaken?',
      text: child
        ? 'Se till att platsen är säker. Ruska försiktigt i axlarna och fråga högt: ”Hallå, är du vaken?”'
        : 'Se till att platsen är säker. Ruska försiktigt i axlarna och fråga högt: ”Hur är det?”',
      speak: child
        ? 'Se till att platsen är säker. Ruska försiktigt i axlarna och fråga högt: Hallå, är du vaken?'
        : 'Se till att platsen är säker. Ruska försiktigt i axlarna och fråga högt: Hur är det?',
      next: 'Svarar inte',
    },
    {
      id: 'call',
      title: 'Ring 112',
      text: 'Ring 112 och sätt telefonen på högtalare. Be någon hämta en hjärtstartare.',
      speak: 'Ring ett ett två och sätt telefonen på högtalare. Be någon hämta en hjärtstartare.',
      next: 'Klart – vidare',
    },
    {
      id: 'airway',
      title: 'Kontrollera andningen',
      text: child
        ? 'Lägg en hand på pannan och lyft hakan med ett eller två fingrar. Spädbarn: böj inte huvudet bakåt. Titta, lyssna och känn efter andning i högst tio sekunder.'
        : 'Lyft hakan och luta huvudet bakåt. Titta, lyssna och känn efter andning i högst tio sekunder.',
      speak: child
        ? 'Lägg en hand på pannan och lyft hakan. På spädbarn ska huvudet inte böjas bakåt. Titta, lyssna och känn efter andning i högst tio sekunder.'
        : 'Lyft hakan och luta huvudet bakåt. Titta, lyssna och känn efter andning i högst tio sekunder.',
      next: 'Andas inte normalt – starta HLR',
    },
  ];
}

export function startSpeech(c: VoiceConfig) {
  if (c.mode === 'child' && !c.handsOnly) {
    return 'Starta HLR. Vi börjar med fem inblåsningar. Täck mun och näsa på spädbarn, knip om näsan på större barn.';
  }
  const hands =
    c.mode === 'child'
      ? 'Tryck på nedre halvan av bröstbenet, en tredjedel av bröstkorgens höjd.'
      : 'Lägg händerna mitt på bröstet. Tryck hårt, fem till sex centimeter, och släpp upp helt.';
  return `Starta HLR. ${hands} Följ min räkning.`;
}

export const AED_SPEECH = 'Slå på hjärtstartaren och följ dess röst. Rör inte personen medan den analyserar eller ger en stöt.';
export const RESUME_SPEECH = 'Fortsätt trycka. Följ min räkning.';
export const BREATHING_SPEECH =
  'Lägg personen i stabilt sidoläge och kontrollera andningen hela tiden tills ambulansen kommer. Börjar personen andas onormalt igen – starta HLR.';

// ---- Tillståndsmaskinen ----------------------------------------------------------------------

export const initialState = (): VoiceState => ({
  phase: 'lead',
  count: 0,
  cycles: 0,
  beatsLeft: LEAD_BEATS,
  beat: 0,
  lastSwitch: 0,
  switches: 0,
  switchPending: false,
});

const switchDue = (s: VoiceState, c: VoiceConfig) => c.team && s.beat - s.lastSwitch >= SWITCH_AFTER_BEATS;

/** Ett slag i takten 110/min. Returnerar nytt tillstånd och eventuellt något att säga. */
export function step(prev: VoiceState, c: VoiceConfig): { state: VoiceState; say?: Say } {
  const s: VoiceState = { ...prev, beat: prev.beat + 1 };
  const max = compressionsFor(c);

  switch (s.phase) {
    case 'lead': {
      s.beatsLeft -= 1;
      if (s.beatsLeft > 0) return { state: s };
      // Barnets 5 första inblåsningar ges bara vid starten, inte efter en paus.
      if (c.mode === 'child' && usesBreaths(c) && s.beat <= LEAD_BEATS) {
        s.phase = 'breaths';
        s.beatsLeft = INITIAL_BREATH_BEATS;
        return { state: s, say: { text: 'Ge fem inblåsningar.', priority: true } };
      }
      s.phase = 'compress';
      s.count = 0;
      return { state: s, say: { text: 'Tryck.', priority: true } };
    }

    case 'compress': {
      s.count += 1;
      if (s.count < max) return { state: s, say: { text: word(s.count), priority: false } };

      s.cycles += 1;
      const swap = switchDue(s, c);
      if (!usesBreaths(c)) {
        if (swap) {
          s.phase = 'switch';
          s.beatsLeft = SWITCH_BEATS;
          return { state: s, say: { text: `${capital(word(max))}. Byt person nu.`, priority: true } };
        }
        s.count = 0;
        return { state: s, say: { text: `${capital(word(max))}. Fortsätt.`, priority: true } };
      }
      s.phase = 'breaths';
      s.beatsLeft = BREATH_BEATS;
      s.switchPending = swap;
      return {
        state: s,
        say: { text: `${capital(word(max))}. Två inblåsningar.${swap ? ' Byt sedan person.' : ''}`, priority: true },
      };
    }

    case 'breaths':
    case 'switch': {
      s.beatsLeft -= 1;
      if (s.beatsLeft > 0) return { state: s };
      const swapped = s.phase === 'switch' || s.switchPending;
      s.phase = 'compress';
      s.count = 0;
      s.switchPending = false;
      if (swapped) {
        s.lastSwitch = s.beat;
        s.switches += 1;
        return { state: s, say: { text: 'Ny person. Tryck.', priority: true } };
      }
      return { state: s, say: { text: 'Tryck.', priority: true } };
    }
  }
}

/** Sekunder sedan starten, för klockan på skärmen. */
export const elapsedSeconds = (s: VoiceState) => Math.floor((s.beat * BEAT_MS) / 1000);
export const formatClock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

/** Sekunder kvar till nästa byte, eller null om ni inte turas om. */
export function secondsToSwitch(s: VoiceState, c: VoiceConfig) {
  if (!c.team) return null;
  return Math.max(0, Math.ceil(((SWITCH_AFTER_BEATS - (s.beat - s.lastSwitch)) * BEAT_MS) / 1000));
}
