// Uppspelning av varningssignalerna (VMA, flyglarm, beredskapslarm, faran över) som syntes.
// Tidsmönstret följer exakt `synth` i src/data/vma.ts – inga påhittade mönster.
// Volymen höjs inte (till skillnad från larmsirenen i Håll mig i handen) – det är en övning.
// GRANSKA: tonhöjden. Datafilen anger bara tiderna. Byt till MCF:s officiella ljudfiler om licensen tillåter det.
import { AudioContext, type GainNode, type OscillatorNode } from 'react-native-audio-api';
import type { Signal } from '../data/vma';

export const SIGNAL_HZ = 520;
const LEVEL = 0.6;
const EDGE_S = 0.03; // kort upp- och nedtoning så att det inte klickar

/** Tidpunkter (ms från start) då signalen slås på och av, enligt mönstret. */
export function signalSchedule(synth: Signal['synth']) {
  const out: { on: number; off: number }[] = [];
  const period = synth.onMs + synth.offMs;
  for (let t = 0; t < synth.totalMs; t += period) {
    out.push({ on: t, off: Math.min(t + synth.onMs, synth.totalMs) });
    if (period <= 0) break;
  }
  return out;
}

export class WarningSignal {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;

  get running() {
    return this.ctx !== null;
  }

  /** Spelar hela signalen en gång. `onEnd` anropas när den är slut eller stoppas. */
  start(signal: Signal, onEnd: () => void) {
    this.stop();
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = SIGNAL_HZ;
      const t0 = ctx.currentTime + 0.05;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      for (const s of signalSchedule(signal.synth)) {
        const on = t0 + s.on / 1000;
        const off = t0 + s.off / 1000;
        gain.gain.setValueAtTime(0, on);
        gain.gain.linearRampToValueAtTime(LEVEL, on + EDGE_S);
        gain.gain.setValueAtTime(LEVEL, off - EDGE_S);
        gain.gain.linearRampToValueAtTime(0, off);
      }
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.ctx = ctx;
      this.osc = osc;
      this.gain = gain;
      this.timer = setTimeout(() => {
        this.stop();
        onEnd();
      }, signal.synth.totalMs + 200);
    } catch {
      this.stop();
      onEnd();
    }
  }

  stop() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    const ctx = this.ctx;
    this.ctx = null;
    try {
      this.osc?.stop();
    } catch {}
    this.osc = null;
    this.gain = null;
    if (ctx) ctx.close().catch(() => {});
  }
}
