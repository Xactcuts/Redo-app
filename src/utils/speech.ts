// Talsyntes på svenska. Viktiga meddelanden avbryter det som sägs; räkningen hoppar
// hellre över ett tal än att halka efter takten.
//
// Robusthet på riktiga telefoner (talpaketet köar internt):
// - Avbryt (stop) bara om något faktiskt talas, och vänta tills motorn är tyst innan nästa
//   tal. Annars kan ett nytt tal hamna i paketets kö utan att någonsin starta.
// - "Talar"-flaggan släpps efter en stund även om motorn aldrig säger att den är klar.
// - Saknar telefonens standardmotor svenska byter vi till Googles talmotor om den finns.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import Speech from '@mhpdev/react-native-speech';
import { VolumeManager } from 'react-native-volume-manager';

export const SPEECH_LANGUAGE = 'sv-SE';
export const GOOGLE_TTS = 'com.google.android.tts';

export function configureSpeech() {
  Speech.configure({
    language: SPEECH_LANGUAGE,
    volume: 1,
    ducking: true, // sänker annat ljud medan rösten talar
    silentMode: 'ignore', // iOS: hörs även om ljudet är avstängt med knappen
    rate: Platform.OS === 'ios' ? 0.55 : 1.15,
  });
}

export type VoiceSetup = { swedish: boolean; engine?: string; switched: boolean };

let setupPromise: Promise<VoiceSetup> | null = null;

/** Ser till att det finns en svensk röst. Byter till Googles motor om standardmotorn saknar svenska. */
export function prepareSwedishVoice(os: string = Platform.OS): Promise<VoiceSetup> {
  if (setupPromise) return setupPromise;
  setupPromise = (async () => {
    try {
      let voices = await Speech.getAvailableVoices('sv');
      let engine: string | undefined;
      let switched = false;
      if (os === 'android') {
        const engines = (await Speech.getEngines().catch(() => [])) ?? [];
        engine = engines.find((e) => e.isDefault)?.label;
        if (!voices?.length) {
          const google = engines.find((e) => e.name === GOOGLE_TTS);
          if (google && !google.isDefault) {
            await Speech.setEngine(GOOGLE_TTS);
            configureSpeech();
            voices = await Speech.getAvailableVoices('sv');
            engine = google.label;
            switched = true;
          }
        }
      }
      return { swedish: Array.isArray(voices) && voices.length > 0, engine, switched };
    } catch {
      return { swedish: false, switched: false };
    }
  })();
  return setupPromise;
}

/** Testläge: nollställ inför nästa test. */
export const resetVoiceSetup = () => {
  setupPromise = null;
};

/** null = vet inte än, true = svensk röst finns, false = saknas i telefonen. */
export function useSwedishVoice() {
  const [available, setAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    prepareSwedishVoice().then((s) => alive && setAvailable(s.swedish));
    return () => {
      alive = false;
    };
  }, []);
  return available;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(() => r(), ms));

async function waitUntilQuiet() {
  for (let i = 0; i < 8; i++) {
    const busy = await Speech.isSpeaking().catch(() => false);
    if (!busy) return;
    await sleep(40);
  }
}

/**
 * Räkneord måste hinnas med på 0,55 s (110 tryck per minut). De läses snabbare än
 * instruktionerna och utan ljudsänkning – den kräver ett systemanrop före varje ord.
 */
export const COUNT_OPTIONS = { rate: Platform.OS === 'ios' ? 0.62 : 1.9, ducking: false };

/** Längsta tid vi väntar på att ett tal ska bli klart innan räkningen släpps fri. */
const maxSpeakMs = (text: string) => Math.max(1200, 800 + text.length * 80);

export function useSpeaker(enabled: boolean) {
  const speaking = useRef(false);
  const release = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const busy = useRef(false);

  const done = useCallback(() => {
    speaking.current = false;
    if (release.current) clearTimeout(release.current);
    release.current = null;
  }, []);

  useEffect(() => {
    configureSpeech();
    prepareSwedishVoice();
    const subs = [Speech.onFinish(done), Speech.onStopped(done), Speech.onError(done)];
    return () => {
      subs.forEach((s) => s?.remove?.());
      if (release.current) clearTimeout(release.current);
      Speech.stop().catch(() => {});
    };
  }, [done]);

  const start = useCallback(
    async (text: string, fast = false) => {
      speaking.current = true;
      if (release.current) clearTimeout(release.current);
      release.current = setTimeout(() => {
        speaking.current = false;
      }, fast ? 900 : maxSpeakMs(text));
      try {
        if (fast) await Speech.speak(text, COUNT_OPTIONS);
        else await Speech.speak(text);
      } catch {
        done();
      }
    },
    [done],
  );

  const say = useCallback(
    (text: string, priority = false) => {
      if (!enabled) return;
      if (!priority) {
        // Räkning: hoppa över hellre än att hamna efter.
        if (speaking.current || busy.current) return;
        start(text, true);
        return;
      }
      // Viktigt meddelande: avbryt det som sägs, vänta tills motorn är tyst och tala sedan.
      busy.current = true;
      chain.current = chain.current
        .then(async () => {
          await prepareSwedishVoice();
          if (speaking.current || (await Speech.isSpeaking().catch(() => false))) {
            await Speech.stop().catch(() => {});
            done();
            await waitUntilQuiet();
          }
          await start(text);
        })
        .catch(() => {})
        .finally(() => {
          busy.current = false;
        });
    },
    [enabled, start, done],
  );

  const stop = useCallback(() => {
    done();
    Speech.stop().catch(() => {});
  }, [done]);

  return { say, stop };
}

export const openVoiceInstaller = () => Speech.openVoiceDataInstaller().catch(() => {});

// ---- Volym och test -------------------------------------------------------------------

/** Höjer mediavolymen om den är låg. Returnerar en funktion som återställer den. */
export async function ensureAudible(min = 0.6, target = 0.85): Promise<() => void> {
  try {
    const { volume } = await VolumeManager.getVolume();
    if (typeof volume === 'number' && volume < min) {
      await VolumeManager.setVolume(target, { type: 'music', showUI: true });
      return () => {
        VolumeManager.setVolume(volume, { type: 'music', showUI: false }).catch(() => {});
      };
    }
  } catch {}
  return () => {};
}

export type VoiceTest = 'started' | 'error' | 'silent';

/** Säger en testmening och rapporterar om talmotorn faktiskt började tala. */
export async function testVoice(): Promise<VoiceTest> {
  configureSpeech();
  await prepareSwedishVoice();
  await Speech.stop().catch(() => {});
  await waitUntilQuiet();
  return new Promise<VoiceTest>((resolve) => {
    let settled = false;
    const finish = (r: VoiceTest) => {
      if (settled) return;
      settled = true;
      subs.forEach((s) => s?.remove?.());
      clearTimeout(timer);
      resolve(r);
    };
    const subs = [Speech.onStart(() => finish('started')), Speech.onError(() => finish('error'))];
    const timer = setTimeout(() => finish('silent'), 4000);
    Speech.speak('Röstguiden fungerar. Ett, två, tre.').catch(() => finish('error'));
  });
}
