/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import Speech from '@mhpdev/react-native-speech';
import { useKeepAwake } from '@sayem314/react-native-keep-awake';
import { VolumeManager } from 'react-native-volume-manager';
import CprVoiceGuide from '../src/components/CprVoiceGuide';
import { ensureAudible, prepareSwedishVoice, resetVoiceSetup, testVoice } from '../src/utils/speech';
import {
  BEAT_MS,
  BREATH_BEATS,
  INITIAL_BREATH_BEATS,
  LEAD_BEATS,
  SWITCH_AFTER_BEATS,
  initialState,
  secondsToSwitch,
  step,
  word,
  type Say,
  type VoiceConfig,
  type VoiceState,
} from '../src/data/cprVoice';

jest.useFakeTimers();

/** Kör n slag och samlar allt som sägs. */
function run(c: VoiceConfig, n: number, from: VoiceState = initialState()) {
  let s = from;
  const said: Say[] = [];
  for (let i = 0; i < n; i++) {
    const r = step(s, c);
    s = r.state;
    if (r.say) said.push(r.say);
  }
  return { s, said, texts: said.map((x) => x.text) };
}

const ADULT: VoiceConfig = { mode: 'adult', handsOnly: false, team: false };

test('räkneorden är rätt på svenska', () => {
  expect([1, 2, 10, 15, 21, 27, 30].map(word)).toEqual(['ett', 'två', 'tio', 'femton', 'tjugoett', 'tjugosju', 'trettio']);
});

test('vuxen: räknar till 30, ber om 2 inblåsningar och börjar om', () => {
  const { s, texts, said } = run(ADULT, LEAD_BEATS + 30);
  expect(texts[0]).toBe('Tryck.');
  expect(texts.slice(1, 4)).toEqual(['ett', 'två', 'tre']);
  expect(texts[texts.length - 1]).toBe('Trettio. Två inblåsningar.');
  expect(said[said.length - 1].priority).toBe(true);
  expect(s).toMatchObject({ phase: 'breaths', cycles: 1 });

  const after = run(ADULT, BREATH_BEATS + 1, s);
  expect(after.texts).toEqual(['Tryck.', 'ett']);
  expect(after.s).toMatchObject({ phase: 'compress', count: 1 });
});

test('barn: 5 inblåsningar först, sedan 15:2', () => {
  const child: VoiceConfig = { mode: 'child', handsOnly: false, team: false };
  const start = run(child, LEAD_BEATS);
  expect(start.texts).toEqual(['Ge fem inblåsningar.']);
  const cycle = run(child, INITIAL_BREATH_BEATS + 15, start.s);
  expect(cycle.texts[0]).toBe('Tryck.');
  expect(cycle.texts[cycle.texts.length - 1]).toBe('Femton. Två inblåsningar.');

  // Efter en paus ges inte de 5 inblåsningarna igen.
  const resumed = run(child, 4, { ...cycle.s, phase: 'lead', beatsLeft: 4, count: 0 });
  expect(resumed.texts).toEqual(['Tryck.']);
});

test('bara tryck: inga inblåsningar, räkningen fortsätter', () => {
  const c: VoiceConfig = { mode: 'adult', handsOnly: true, team: false };
  const { texts, s } = run(c, LEAD_BEATS + 31);
  expect(texts).toContain('Trettio. Fortsätt.');
  expect(texts.some((t) => t.includes('inblåsning'))).toBe(false);
  expect(s).toMatchObject({ phase: 'compress', count: 1, cycles: 1 });
});

test('flera som turas om: byte efter två minuter, vid slutet av en omgång', () => {
  const c: VoiceConfig = { ...ADULT, team: true };
  expect(SWITCH_AFTER_BEATS * BEAT_MS).toBeGreaterThanOrEqual(119000);
  const { texts, s } = run(c, SWITCH_AFTER_BEATS + 80);
  expect(texts).toContain('Trettio. Två inblåsningar. Byt sedan person.');
  expect(texts).toContain('Ny person. Tryck.');
  expect(s.switches).toBe(1);
  expect(secondsToSwitch(s, c)).toBeGreaterThan(60);
  expect(secondsToSwitch(s, ADULT)).toBeNull();

  const handsOnly = run({ mode: 'adult', handsOnly: true, team: true }, SWITCH_AFTER_BEATS + 40);
  expect(handsOnly.texts).toContain('Trettio. Byt person nu.');
  expect(handsOnly.texts).toContain('Ny person. Tryck.');
});

// ---- Komponenten -------------------------------------------------------------------------

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0);
const spoken = () => (Speech.speak as jest.Mock).mock.calls.map((c) => c[0] as string);

async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    r = ReactTestRenderer.create(<CprVoiceGuide />);
  });
  return r;
}

beforeEach(() => {
  jest.clearAllMocks();
  resetVoiceSetup();
});

test('guiden leder genom stegen och talar på svenska', async () => {
  const r = await render();
  expect(useKeepAwake).toHaveBeenCalled();
  expect(Speech.configure).toHaveBeenCalledWith(expect.objectContaining({ language: 'sv-SE' }));

  await ReactTestRenderer.act(async () => byText(r, 'Starta röstguiden').props.onPress());
  expect(texts(r)).toContain('Är personen vaken?');
  expect(spoken()[0]).toContain('Ruska försiktigt');

  await ReactTestRenderer.act(async () => byText(r, 'Svarar inte').props.onPress());
  expect(spoken().pop()).toContain('Ring ett ett två');
  await ReactTestRenderer.act(async () => byText(r, 'Klart – vidare').props.onPress());
  await ReactTestRenderer.act(async () => byText(r, 'Andas inte normalt – starta HLR').props.onPress());
  expect(spoken().pop()).toContain('Lägg händerna mitt på bröstet');

  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(BEAT_MS * (LEAD_BEATS + 30));
  });
  expect(spoken()).toContain('Trettio. Två inblåsningar.');
  expect(texts(r)).toContain('Ge 2 inblåsningar');
  expect(texts(r)).toContain('1 omgång');
  await ReactTestRenderer.act(() => r.unmount());
});

test('hjärtstartaren pausar räkningen, och man kan fortsätta', async () => {
  const r = await render();
  await ReactTestRenderer.act(async () => byText(r, 'Har du redan ringt 112? Gå direkt till tryck ›').props.onPress());
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(BEAT_MS * (LEAD_BEATS + 5));
  });
  expect(texts(r)).toContain('5');

  await ReactTestRenderer.act(async () => byText(r, '⚡ Hjärtstartaren är här').props.onPress());
  expect(spoken().pop()).toContain('Slå på hjärtstartaren');
  const before = (Speech.speak as jest.Mock).mock.calls.length;
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(BEAT_MS * 20);
  });
  expect((Speech.speak as jest.Mock).mock.calls.length).toBe(before);

  await ReactTestRenderer.act(async () => byText(r, 'Fortsätt HLR').props.onPress());
  expect(spoken().pop()).toBe('Fortsätt trycka. Följ min räkning.');
  await ReactTestRenderer.act(async () => byText(r, 'Personen andas normalt').props.onPress());
  expect(spoken().pop()).toContain('stabilt sidoläge');
  await ReactTestRenderer.act(() => r.unmount());
  expect(Speech.stop).toHaveBeenCalled();
});

test('varnar om svensk röst saknas', async () => {
  (Speech.getAvailableVoices as jest.Mock).mockResolvedValueOnce([]);
  const r = await render();
  expect(texts(r)).toContain('Svensk röst saknas');
  await ReactTestRenderer.act(() => r.unmount());
});

// ---- Robusthet på riktiga telefoner ----------------------------------------------------------

/** Låter väntande promises (talkedjan) köras klart. */
const flush = () =>
  ReactTestRenderer.act(async () => {
    for (let i = 0; i < 20; i++) await Promise.resolve();
  });

test('byter till Googles talmotor om standardmotorn saknar svenska', async () => {
  (Speech.getAvailableVoices as jest.Mock).mockResolvedValueOnce([]).mockResolvedValueOnce([{ language: 'sv-SE' }]);
  (Speech.getEngines as jest.Mock).mockResolvedValueOnce([
    { name: 'com.samsung.SMT', label: 'Samsung', isDefault: true },
    { name: 'com.google.android.tts', label: 'Google', isDefault: false },
  ]);
  const s = await prepareSwedishVoice('android');
  expect(Speech.setEngine).toHaveBeenCalledWith('com.google.android.tts');
  expect(s).toMatchObject({ swedish: true, switched: true, engine: 'Google' });
});

test('avbryter inte i onödan – stop anropas bara om något talas', async () => {
  const r = await render();
  await ReactTestRenderer.act(async () => byText(r, 'Starta röstguiden').props.onPress());
  await flush();
  expect(Speech.stop).not.toHaveBeenCalled();
  expect(spoken()[0]).toContain('Ruska försiktigt');

  // Den första meningen räknas som pågående – nästa viktiga meddelande ska avbryta först.
  await ReactTestRenderer.act(async () => byText(r, 'Svarar inte').props.onPress());
  await flush();
  expect(Speech.stop).toHaveBeenCalledTimes(1);
  expect(spoken().pop()).toContain('Ring ett ett två');
  await ReactTestRenderer.act(() => r.unmount());
});

test('räkningen fastnar inte om motorn aldrig säger att den är klar', async () => {
  const r = await render();
  await ReactTestRenderer.act(async () => byText(r, 'Har du redan ringt 112? Gå direkt till tryck ›').props.onPress());
  // Inga onFinish-händelser kommer i testerna – ändå ska räkneord sägas efter en stund.
  for (let i = 0; i < LEAD_BEATS + 29; i++) {
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(BEAT_MS);
    });
    await flush();
  }
  const words = spoken().filter((t) => /^[a-zåäö]+$/.test(t));
  expect(words.length).toBeGreaterThan(3);
  await ReactTestRenderer.act(() => r.unmount());
});

test('låg mediavolym höjs och återställs', async () => {
  (VolumeManager.getVolume as jest.Mock).mockResolvedValueOnce({ volume: 0.1 });
  const restore = await ensureAudible();
  expect(VolumeManager.setVolume).toHaveBeenCalledWith(0.85, expect.objectContaining({ type: 'music' }));
  restore();
  expect(VolumeManager.setVolume).toHaveBeenLastCalledWith(0.1, expect.objectContaining({ type: 'music' }));
});

test('testa rösten rapporterar om talmotorn startar – eller inte', async () => {
  let onStart: (() => void) | undefined;
  (Speech.onStart as jest.Mock).mockImplementationOnce((cb: () => void) => {
    onStart = cb;
    return { remove: jest.fn() };
  });
  const started = testVoice();
  await flush();
  onStart?.();
  await expect(started).resolves.toBe('started');

  const silent = testVoice();
  await flush();
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(4100);
  });
  await expect(silent).resolves.toBe('silent');
});
