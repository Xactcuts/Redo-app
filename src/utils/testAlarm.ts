// Nästa provlarm för Hesa Fredrik: kl. 15.00 första helgfria måndagen i mars, juni, september och december
// (src/data/vma.ts, TEST_MONTHS). Svenska röda dagar räknas fram här, även de som hänger på påsken.
// I praktiken kan bara nationaldagen (6 juni) falla på en första måndag, men alla röda dagar finns med
// så att beräkningen håller om månaderna ändras.
import { TEST_MONTHS } from '../data/vma';

export const TEST_HOUR = 15;

/** Påskdagen (gregoriansk kalender, Meeus/Jones/Butcher). Månad 0-baserad. */
export function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Första lördagen från och med ett datum. */
const saturdayFrom = (year: number, month: number, day: number) => {
  const d = new Date(year, month, day);
  return addDays(d, (6 - d.getDay() + 7) % 7);
};

/** Sveriges allmänna helgdagar (röda dagar) ett visst år. */
export function swedishHolidays(year: number): Date[] {
  const easter = easterSunday(year);
  return [
    new Date(year, 0, 1), // nyårsdagen
    new Date(year, 0, 6), // trettondedag jul
    addDays(easter, -2), // långfredagen
    easter, // påskdagen
    addDays(easter, 1), // annandag påsk
    new Date(year, 4, 1), // första maj
    addDays(easter, 39), // Kristi himmelsfärds dag
    addDays(easter, 49), // pingstdagen
    new Date(year, 5, 6), // nationaldagen
    saturdayFrom(year, 5, 20), // midsommardagen
    saturdayFrom(year, 9, 31), // alla helgons dag
    new Date(year, 11, 25), // juldagen
    new Date(year, 11, 26), // annandag jul
  ];
}

export const isHoliday = (d: Date) => swedishHolidays(d.getFullYear()).some((h) => key(h) === key(d));

/** Provlarmet en viss månad: första måndagen som inte är röd dag, kl. 15.00. */
export function testAlarmIn(year: number, month: number) {
  let d = new Date(year, month, 1);
  d = addDays(d, (1 - d.getDay() + 7) % 7);
  while (isHoliday(d)) d = addDays(d, 7);
  d.setHours(TEST_HOUR, 0, 0, 0);
  return d;
}

/** Nästa provlarm efter `from`. Pågår det just nu (inom 2 minuter) räknas det fortfarande som nästa. */
export function nextTestAlarm(from: Date = new Date()) {
  for (let y = from.getFullYear(); y <= from.getFullYear() + 1; y++) {
    for (const m of TEST_MONTHS) {
      const d = testAlarmIn(y, m);
      if (d.getTime() + 2 * 60 * 1000 > from.getTime()) return d;
    }
  }
  return testAlarmIn(from.getFullYear() + 1, TEST_MONTHS[0]);
}

const WEEKDAYS = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'];
const MONTHS = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];

/** "måndag 7 december 2026 kl. 15.00" – skrivs ut för hand, så att det inte beror på telefonens språk. */
export const formatTestAlarm = (d: Date) =>
  `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} kl. ${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
