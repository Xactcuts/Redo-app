// Säsongspåminnelser (REDO_PLAN.md modul 38) – Gratis (beslut 2026-12-13).
// Lokala notiser på telefonen, av från början. Bara vilka påminnelser som är påslagna sparas
// (REMINDER_STORAGE_KEY). Inget skickas över nätet. Texterna ska vara lugna – aldrig skrämmande.
//
// Underlag (kontrollerat 2026-12-13):
// - VMA: MCF, "Utomhusvarning – Hesa Fredrik" (granskad 2026-11-16) – provlarm första helgfria måndagen i mars,
//   juni, september och december kl. 15.00 (räknas fram i src/utils/testAlarm.ts).
// - Brandvarnaren: Brandskyddsföreningen (pressmeddelande 2026-11-30) och Krisinformation.se, "Hemberedskap"
//   (uppdaterad 2026-12-12): testa en gång i månaden.
// - Hemberedskapen: MCF, "Beredskapsveckan" (granskad 2026-11-19) – vecka 39 varje år. Krisinformation.se: kontrollera
//   förrådsvattnet en eller ett par gånger per år. Ingen myndighet anger att hela förrådet ska ses över en gång om året.
// - Vinterbilen: Trafikverket och Transportstyrelsen – dubbdäck tillåtna från 1 oktober. NTF: montera nya däck på hösten.
//   Ingen myndighet anger en månad för att packa bilen, så 1 oktober är REDO:s eget val.
// - Nödkortet: 1177, "ICE – nödnummer till närstående i mobilen" (uppdaterad 2026-09-16) – håll uppgifterna aktuella.
//   Inget intervall anges, så en gång om året i januari är REDO:s eget förslag.
// - Fästingar och TBE (modul 51): 1177, "Fästingbett" (uppdaterad 2026-09-02) och "Vaccination mot TBE" (uppdaterad
//   2026-06-02) – säsongen brukar vara mars–november, och "Vaccinera dig i god tid innan fästingsäsongen". Sidan anger
//   inte hur många veckor före. En påminnelse 1 mars kommer när säsongen redan har börjat, så den kommer 1 februari
//   för att ge tid att boka vaccin. Själva dagen är REDO:s eget val.
// GRANSKA: tidpunkterna inför varje år.
import type { RootStackParamList } from '../navigation/types';
import { nextTestAlarm } from '../utils/testAlarm';

export type ReminderId = 'vma' | 'smokeAlarm' | 'supplies' | 'winterCar' | 'iceCard' | 'ticks';

type Route = keyof RootStackParamList;

export type Reminder = {
  id: ReminderId;
  title: string;
  /** Kort rad i Inställningar: när påminnelsen kommer. */
  when: string;
  /** Notisens text. */
  body: string;
  route: Route;
  params?: object;
  /** De kommande tidpunkterna efter `from`, i ordning. */
  next: (from: Date, count: number) => Date[];
};

export const REMINDER_STORAGE_KEY = 'reminders:device';
export const REMINDER_SCHEME = 'redo://reminder';
/** Så många tillfällen per påminnelse läggs in i förväg, så att de kommer även om appen inte öppnas. */
export const AHEAD = 4;

const at = (y: number, m: number, d: number, h: number) => new Date(y, m, d, h, 0, 0, 0);

/** Samma datum varje år (månad 0–11), de närmaste `count` gångerna efter `from`. */
export function yearly(months: number[], day: number, hour: number) {
  return (from: Date, count: number) => {
    const out: Date[] = [];
    for (let y = from.getFullYear(); out.length < count; y++) {
      for (const m of [...months].sort((a, b) => a - b)) {
        const d = at(y, m, day, hour);
        if (d.getTime() > from.getTime() && out.length < count) out.push(d);
      }
    }
    return out;
  };
}

/** Måndagen i vecka `week` (ISO 8601) kl. `hour`, varje år. Beredskapsveckan är vecka 39. */
export function isoWeekMonday(week: number, hour: number) {
  const monday = (y: number) => {
    const jan4 = new Date(y, 0, 4);
    return at(y, 0, 4 - ((jan4.getDay() + 6) % 7) + (week - 1) * 7, hour);
  };
  return (from: Date, count: number) => {
    const out: Date[] = [];
    for (let y = from.getFullYear(); out.length < count; y++) {
      const d = monday(y);
      if (d.getTime() > from.getTime()) out.push(d);
    }
    return out;
  };
}

/** Kvällen före varje provlarm kl. 18. */
export function eveningBeforeTestAlarms(from: Date, count: number) {
  const out: Date[] = [];
  let cursor = from;
  while (out.length < count) {
    const test = nextTestAlarm(cursor);
    const eve = at(test.getFullYear(), test.getMonth(), test.getDate() - 1, 18);
    if (eve.getTime() > from.getTime()) out.push(eve);
    cursor = new Date(test.getTime() + 60 * 60 * 1000);
  }
  return out;
}

export const REMINDERS: Reminder[] = [
  {
    id: 'vma',
    title: 'VMA-provlarm',
    when: 'Kvällen före provlarmet, fyra gånger om året',
    body: 'I morgon kl. 15.00 testas Hesa Fredrik. Det är bara ett test – du behöver inte göra något.',
    route: 'Warning Signals',
    next: eveningBeforeTestAlarms,
  },
  {
    id: 'smokeAlarm',
    title: 'Testa brandvarnaren',
    when: 'Den 1 varje månad',
    body: 'Tryck på testknappen på brandvarnarna. Hörs ingen signal: byt batteri. Testa gärna en gång i månaden.',
    route: 'Home Fire',
    params: { tab: 'prevent' },
    next: yearly([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 1, 10),
  },
  {
    id: 'supplies',
    title: 'Se över hemberedskapen',
    when: 'Måndagen i Beredskapsveckan (vecka 39)',
    body: 'Det är Beredskapsveckan. Ett bra tillfälle att se över vatten, mat, batterier och kontanter – och att byta vattnet i dunkarna.',
    route: 'Home Preparedness',
    params: { tab: 'list' },
    next: isoWeekMonday(39, 10),
  },
  {
    id: 'winterCar',
    title: 'Vinterutrusta bilen',
    when: 'Varje år 1 oktober',
    body: 'Från i dag får du ha dubbdäck. Ett bra tillfälle att packa bilen för vintern: filt, skrapa, spade och laddare.',
    route: 'Winter Car',
    params: { tab: 'kit' },
    next: yearly([9], 1, 10),
  },
  {
    id: 'iceCard',
    title: 'Kontrollera nödkortet',
    when: 'En gång om året, i januari (REDO:s förslag)',
    body: 'Stämmer läkemedel, allergier och anhöriga på ditt nödkort fortfarande?',
    route: 'ICE Card',
    next: yearly([0], 15, 10),
  },
  {
    id: 'ticks',
    title: 'Fästingar och TBE',
    when: 'Varje år 1 februari, före fästingsäsongen',
    body: 'Fästingsäsongen börjar oftast i mars. Vill du vaccinera dig mot TBE är det bra att göra det i god tid. Kolla gärna om du är i ett riskområde.',
    route: 'Natural Hazards',
    params: { hazard: 'tick' },
    next: yearly([1], 1, 10),
  },
];

export const reminderUrl = (id: ReminderId) => `${REMINDER_SCHEME}?id=${id}`;

export function parseReminderUrl(url: string | null | undefined): ReminderId | null {
  if (!url || !url.startsWith(`${REMINDER_SCHEME}?id=`)) return null;
  const id = url.slice(REMINDER_SCHEME.length + 4) as ReminderId;
  return REMINDERS.some((r) => r.id === id) ? id : null;
}

export function parseEnabled(raw: string | null): ReminderId[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? REMINDERS.map((r) => r.id).filter((id) => v.includes(id)) : [];
  } catch {
    return [];
  }
}

export type ScheduledReminder = { key: string; title: string; body: string; url: string; at: number };

/** Allt som ska ligga på telefonen för de påslagna påminnelserna, i tidsordning. */
export function upcoming(ids: ReminderId[], now = new Date(), count = AHEAD): ScheduledReminder[] {
  return REMINDERS.filter((r) => ids.includes(r.id))
    .flatMap((r) =>
      r.next(now, count).map((d) => ({ key: `${r.id}-${d.getTime()}`, title: r.title, body: r.body, url: reminderUrl(r.id), at: d.getTime() })),
    )
    .sort((a, b) => a.at - b.at);
}
