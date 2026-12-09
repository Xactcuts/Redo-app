// Larmsiren som skapas direkt i koden (ingen ljudfil) och höjer volymen till max.
// Volymen återställs när sirenen stängs av.
import { AudioContext, AudioManager, type GainNode, type OscillatorNode } from 'react-native-audio-api';
import { VolumeManager } from 'react-native-volume-manager';

export const SIREN_LOW_HZ = 650;
export const SIREN_HIGH_HZ = 1600;
export const SIREN_SWEEP_S = 1.2; // en tjutande upp-och-ner-svepning

export class Siren {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private previousVolume: number | null = null;

  get running() {
    return this.ctx !== null;
  }

  async start() {
    if (this.ctx) return;
    await this.maxVolume();
    try {
      // iOS: spela även när ljudet är avstängt med knappen på sidan.
      AudioManager.setSystemOptions({ ios: { category: 'playback', mode: 'default', options: [] } });
    } catch {}
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square'; // skarpt och genomträngande
      gain.gain.value = 1;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.ctx = ctx;
      this.osc = osc;
      this.gain = gain;
      this.sweep();
      this.timer = setInterval(() => this.sweep(), SIREN_SWEEP_S * 1000);
    } catch {
      this.ctx = null;
    }
  }

  private sweep() {
    if (!this.ctx || !this.osc) return;
    const t = this.ctx.currentTime;
    const f = this.osc.frequency;
    f.setValueAtTime(SIREN_LOW_HZ, t);
    f.linearRampToValueAtTime(SIREN_HIGH_HZ, t + SIREN_SWEEP_S / 2);
    f.linearRampToValueAtTime(SIREN_LOW_HZ, t + SIREN_SWEEP_S);
  }

  /** 0 = tyst, 1 = fullt. Sänks medan rösten talar och under 112-samtalet. */
  setLevel(level: number) {
    if (!this.ctx || !this.gain) return;
    try {
      this.gain.gain.setValueAtTime(level, this.ctx.currentTime);
    } catch {}
  }

  async stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    const ctx = this.ctx;
    this.ctx = null;
    try {
      this.osc?.stop();
    } catch {}
    this.osc = null;
    this.gain = null;
    if (ctx) await ctx.close().catch(() => {});
    await this.restoreVolume();
  }

  private async maxVolume() {
    try {
      const v = await VolumeManager.getVolume();
      this.previousVolume = typeof v?.volume === 'number' ? v.volume : null;
      await VolumeManager.setVolume(1, { type: 'music', showUI: false });
    } catch {}
  }

  private async restoreVolume() {
    if (this.previousVolume === null) return;
    try {
      await VolumeManager.setVolume(this.previousVolume, { type: 'music', showUI: false });
    } catch {}
    this.previousVolume = null;
  }
}
