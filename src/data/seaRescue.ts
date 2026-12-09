// Sjöräddning. Källa: Sjöfartsverket, "När olyckan är framme" (kontrollerad 2026-11-29),
// SOS Alarm om 112-appen. Låt någon med kunskap om sjöräddning granska texterna före publicering.

export const SEA_SOURCE_URL = 'https://www.sjofartsverket.se/sv/tjanster/sakert-batliv/nar-olyckan-ar-framme/';
export const APP_112_URL = 'https://www.sosalarm.se/112-och-andra-viktiga-nummer/112-appen/fragor-och-svar/';

/** Det Sjöfartsverket säger att larmoperatören kan fråga om. */
export const SEA_QUESTIONS = [
  'Vad har hänt?',
  'Hur många personer är i fara?',
  'Ditt mobilnummer – och om det finns fler telefoner ombord.',
  'Var ni är – läs upp positionen ovan.',
  'Vad ni tänker göra nu.',
];

export const VHF_STEPS = [
  'Har radion DSC: lyft locket och håll in den röda DISTRESS-knappen i cirka 5 sekunder. Det skickar ett nödlarm med er position.',
  'Välj kanal 16 och högsta sändareffekt.',
  'Håll in sändknappen, tala lugnt och tydligt och läs meddelandet nedan.',
  'Släpp sändknappen och lyssna. Upprepa om ingen svarar.',
];

/** Nödmeddelandet. {POS} ersätts med positionen om den finns. */
export const MAYDAY_SCRIPT = [
  'MAYDAY, MAYDAY, MAYDAY',
  'Detta är [båtens namn] – [båtens namn] – [båtens namn]',
  'Anropssignal och MMSI-nummer, om ni har',
  'MAYDAY [båtens namn]',
  'Position: {POS}',
  'Vad som har hänt – till exempel grundstötning, brand, vattenläcka eller man överbord',
  'Vilken hjälp ni behöver',
  'Antal personer ombord',
  'Annat som hjälper – båttyp, färg, flytvästar på',
  'Över',
];

export const VHF_NOTE =
  'MAYDAY används bara vid allvarlig och omedelbar fara för liv. Är det inte lika akut: anropa SWEDEN RESCUE på kanal 16 eller ring 112 och begär sjöräddning. Kanal 16 passas dygnet runt av sjöräddningscentralen (JRCC).';

export const PERSON_IN_WATER = [
  'Ropa ”Man överbord!” och peka mot personen. Låt någon hålla ögonen på hen hela tiden.',
  'Kasta något som flyter – en livboj, dyna eller kastlina.',
  'Ring 112 och begär sjöräddning.',
  'Hoppa inte i själv om det inte är säkert. Fler i vattnet gör räddningen svårare.',
];

export const SEA_SMS = (pos: string, link: string) =>
  `NÖDLÄGE TILL SJÖSS. Jag behöver hjälp. Min position: ${pos}. Karta: ${link} – Ring 112 och begär sjöräddning om du inte når mig.`;
