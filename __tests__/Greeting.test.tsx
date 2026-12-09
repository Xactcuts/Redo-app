/**
 * @format
 */

import { greeting } from '../src/screens/HomeScreen';

const at = (h: number, m = 0) => new Date(2026, 10, 30, h, m);

test('hälsningen följer tiden på dygnet', () => {
  expect(greeting(at(0, 5))).toBe('God natt');
  expect(greeting(at(4, 59))).toBe('God natt');
  expect(greeting(at(5))).toBe('God morgon');
  expect(greeting(at(9, 59))).toBe('God morgon');
  expect(greeting(at(10))).toBe('Hej');
  expect(greeting(at(16, 59))).toBe('Hej');
  expect(greeting(at(17))).toBe('God kväll');
  expect(greeting(at(23, 59))).toBe('God kväll');
});
