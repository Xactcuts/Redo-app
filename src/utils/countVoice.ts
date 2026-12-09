// Räkneord som spelas upp exakt i takt.
// Android: orden spelas in en gång med telefonens svenska talmotor (CountVoiceModule.kt) och
// spelas sedan upp direkt på varje tryck – utan talmotorns fördröjning före varje ord.
// Fungerar inte inspelningen (eller på iOS) används vanlig talsyntes som tidigare.
//
// För att rösten inte ska släpa efter trycket:
// - tystnaden i början av varje inspelning klipps bort (findOnset), och
// - nästa ord schemaläggs i förväg på ljudets egen klocka, lite före nästa tryck,
//   så att ljudsystemets fördröjning tas igen (OUTPUT_LEAD_S).
import { NativeModules, Platform } from 'react-native';
import { AudioContext, type AudioBuffer, type AudioBufferSourceNode } from 'react-native-audio-api';
import { word } from '../data/cprVoice';

type CountVoiceNative = {
  synthesize(words: string[], language: string, rate: number, key: string): Promise<string[]>;
};

export const COUNT_WORDS = Array.from({ length: 30 }, (_, i) => word(i + 1));
export const COUNT_RATE = 1.35; // ord som "tjugosju" ska rymmas inom 0,55 s
export const OUTPUT_LEAD_S = 0.08; // ljudsystemets ungefärliga fördröjning på Android
const ONSET_MARGIN_S = 0.01; // behåll en hundradel före ordet så att första ljudet inte klipps
const CACHE_KEY = `sv-${COUNT_RATE}-v1`;

/** Sekunder in i inspelningen där ordet börjar (första ljudet över ett tröskelvärde). */
export function findOnset(data: Float32Array, sampleRate: number): number {
  let peak = 0;
  for (let i = 0; i < data.length; i++) {
    const v = Math.abs(data[i]);
    if (v > peak) peak = v;
  }
  if (peak === 0 || sampleRate <= 0) return 0;
  const threshold = peak * 0.05;
  for (let i = 0; i < data.length; i++) {
    if (Math.abs(data[i]) >= threshold) return Math.max(0, i / sampleRate - ONSET_MARGIN_S);
  }
  return 0;
}

export class CountPlayer {
  private ctx: AudioContext | null = null;
  private buffers: (AudioBuffer | null)[] = [];
  private onsets: number[] = [];
  private current: AudioBufferSourceNode | null = null;
  private scheduledFor: number | null = null;
  ready = false;

  /** Spelar in och laddar orden. Returnerar false om det inte går – då används talsyntes. */
  async prepare(native: CountVoiceNative | undefined = NativeModules.CountVoice, os: string = Platform.OS) {
    if (os !== 'android' || !native) return false;
    try {
      const paths = await native.synthesize(COUNT_WORDS, 'sv-SE', COUNT_RATE, CACHE_KEY);
      const ctx = new AudioContext();
      const buffers = await Promise.all(paths.map((p) => ctx.decodeAudioData(p).catch(() => null)));
      if (buffers.some((b) => !b)) {
        await ctx.close().catch(() => {});
        return false;
      }
      this.ctx = ctx;
      this.buffers = buffers;
      this.onsets = buffers.map((b) => {
        try {
          return findOnset(b!.getChannelData(0), b!.sampleRate);
        } catch {
          return 0;
        }
      });
      this.ready = true;
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Schemalägger ordet för tryck nummer n (1–30) att höras om `delayS` sekunder.
   * Ett tidigare ord som fortfarande hörs klipps av när det nya börjar.
   */
  schedule(n: number, delayS: number) {
    const ctx = this.ctx;
    const buffer = this.buffers[n - 1];
    if (!ctx || !buffer) return false;
    try {
      const at = ctx.currentTime + Math.max(0, delayS);
      try {
        this.current?.stop(at);
      } catch {}
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(at, this.onsets[n - 1] ?? 0);
      this.current = src;
      this.scheduledFor = n;
      return true;
    } catch {
      return false;
    }
  }

  /** Spelar ordet direkt. */
  play(n: number) {
    return this.schedule(n, 0);
  }

  /** Är ordet för tryck n redan schemalagt? Då ska det inte spelas en gång till. */
  isScheduled(n: number) {
    return this.scheduledFor === n;
  }

  /** Avbryter det som hörs eller väntar – vid paus, hjärtstartare eller avslut. */
  cancel() {
    try {
      this.current?.stop();
    } catch {}
    this.current = null;
    this.scheduledFor = null;
  }

  async close() {
    this.cancel();
    this.ready = false;
    const ctx = this.ctx;
    this.ctx = null;
    if (ctx) await ctx.close().catch(() => {});
  }
}
