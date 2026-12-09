// VMA och Hesa Fredrik – vad signalerna betyder och vad du gör.
//
// Underlag (kontrollerat 2026-12-02):
// - MSB/MCF via SVT och kommuner (Malmö, Ödeshög), Länsstyrelsen Halland 2026-09-07.
//   Viktigt meddelande: 7 s signal, 14 s tystnad, minst 2 minuter. Faran över: ca 30 s ihållande signal.
//   Flyglarm: korta stötar (2 s signal, 2 s paus) under 1 minut. Beredskapslarm: 30 s signal, 15 s paus under 5 minuter.
//   Provlarm kl. 15.00 första helgfria måndagen i mars, juni, september och december.
// - Malmö stad: från sommaren 2026 kan VMA även komma direkt i mobilen.
// GRANSKA: jämför mot MCF:s sida om VMA innan publicering. Ljudfiler: använd MCF:s officiella ljud
// om licensen tillåter det, annars en egen syntes som följer mönstret nedan (aldrig ett påhittat ljud).

export type Signal = {
  id: 'vma' | 'flyglarm' | 'beredskapslarm' | 'faranover';
  name: string;
  pattern: string;
  /** Mönster för syntes: [ljud ms, tystnad ms] som upprepas, totalt totalMs. */
  synth: { onMs: number; offMs: number; totalMs: number };
  when: string;
  doNow: string[];
};

export const SIGNALS: Signal[] = [
  {
    id: 'vma',
    name: 'Viktigt meddelande (VMA)',
    pattern: '7 sekunders signal, 14 sekunders tystnad – upprepas i minst 2 minuter.',
    synth: { onMs: 7000, offMs: 14000, totalMs: 126000 },
    when: 'Vid allvarlig fara i fredstid, till exempel gasutsläpp, stor brand med giftig rök eller risk för dammbrott.',
    doNow: [
      'Gå inomhus.',
      'Stäng dörrar, fönster och om möjligt ventilationen.',
      'Lyssna på Sveriges Radio P4 eller se på tv/text-tv.',
      'Ring inte 112 för att fråga – håll linjerna fria. Information finns på 113 13 och krisinformation.se.',
    ],
  },
  {
    id: 'flyglarm',
    name: 'Flyglarm',
    pattern: 'Korta stötar – 2 sekunders signal, 2 sekunders paus – under 1 minut.',
    synth: { onMs: 2000, offMs: 2000, totalMs: 60000 },
    when: 'Vid krig, när ett luftanfall väntas.',
    doNow: ['Sök skydd omedelbart – skyddsrum, källare eller annat skyddat utrymme.', 'Lyssna på Sveriges Radio P4.'],
  },
  {
    id: 'beredskapslarm',
    name: 'Beredskapslarm',
    pattern: '30 sekunders signal, 15 sekunders paus – under 5 minuter.',
    synth: { onMs: 30000, offMs: 15000, totalMs: 300000 },
    when: 'När regeringen beslutar om högsta beredskap.',
    doNow: [
      'Lyssna på Sveriges Radio P4 och följ myndigheternas information.',
      'Är du krigsplacerad: inställ dig enligt din krigsplacering.',
    ],
  },
  {
    id: 'faranover',
    name: 'Faran över',
    pattern: 'En lång ihållande signal på cirka 30 sekunder.',
    synth: { onMs: 30000, offMs: 0, totalMs: 30000 },
    when: 'När faran har passerat – och när provlarmet är slut.',
    doNow: ['Fortsätt följa informationen i P4 och på krisinformation.se.'],
  },
];

export const TEST_INFO =
  'Signalen testas kl. 15.00 den första helgfria måndagen i mars, juni, september och december. Vid provlarmet behöver du inte göra något.';

export const MOBILE_INFO = 'VMA kan också komma som meddelande direkt i din mobil.';

/** Nästa provlarm efter `from`: första helgfria måndagen i mars, juni, september eller december kl. 15.00.
 *  Helgdagar: kontrollera mot svenska röda dagar (t.ex. annandag påsk kan falla på en måndag). */
export const TEST_MONTHS = [2, 5, 8, 11]; // 0-baserade månader
