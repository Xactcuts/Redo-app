/**
 * @format
 */

import { COUNT_RATE, COUNT_WORDS, CountPlayer, findOnset } from '../src/utils/countVoice';

const paths = COUNT_WORDS.map((_, i) => `file:///cache/countvoice/${i}.wav`);

test('räkneorden är ett till trettio', () => {
  expect(COUNT_WORDS).toHaveLength(30);
  expect(COUNT_WORDS[0]).toBe('ett');
  expect(COUNT_WORDS[29]).toBe('trettio');
});

test('spelar in orden med svensk röst och spelar upp dem', async () => {
  const native = { synthesize: jest.fn(() => Promise.resolve(paths)) };
  const p = new CountPlayer();
  expect(await p.prepare(native, 'android')).toBe(true);
  expect(native.synthesize).toHaveBeenCalledWith(COUNT_WORDS, 'sv-SE', COUNT_RATE, expect.any(String));
  expect(p.ready).toBe(true);
  expect(p.play(1)).toBe(true);
  expect(p.play(30)).toBe(true);
  expect(p.play(31)).toBe(false);
  await p.close();
  expect(p.ready).toBe(false);
});

test('faller tillbaka på talsyntes om inspelningen inte går', async () => {
  const failing = { synthesize: jest.fn(() => Promise.reject(new Error('language'))) };
  const p = new CountPlayer();
  expect(await p.prepare(failing, 'android')).toBe(false);
  expect(p.ready).toBe(false);
  expect(await new CountPlayer().prepare(undefined, 'android')).toBe(false);
  expect(await new CountPlayer().prepare({ synthesize: jest.fn() }, 'ios')).toBe(false);
});

test('tystnaden före ordet klipps bort', () => {
  const rate = 1000;
  const data = new Float32Array(1000);
  for (let i = 300; i < 600; i++) data[i] = Math.sin(i) * 0.8; // ordet börjar efter 0,3 s
  expect(findOnset(data, rate)).toBeCloseTo(0.29, 2);
  expect(findOnset(new Float32Array(100), rate)).toBe(0);
});

test('nästa ord kan schemaläggas i förväg och spelas inte två gånger', async () => {
  const p = new CountPlayer();
  await p.prepare({ synthesize: jest.fn(() => Promise.resolve(paths)) }, 'android');
  expect(p.schedule(5, 0.47)).toBe(true);
  expect(p.isScheduled(5)).toBe(true);
  expect(p.isScheduled(6)).toBe(false);
  p.cancel();
  expect(p.isScheduled(5)).toBe(false);
  await p.close();
});
