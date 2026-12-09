// Håll mig i handen – trygghetslarm för den som är rädd att gå ensam.
//
// Viktigt om 112: Android och iOS låter inte appar ringa nödnummer helt automatiskt.
// Appen öppnar telefonappen med 112 ifyllt – användaren trycker på den gröna luren.
// Vid samtal till 112 får SOS Alarm oftast telefonens position automatiskt (SOS Alarm, 112-appen,
// frågor och svar). Koordinaterna visas ändå stort så att de kan läsas upp.

export const ALARM_SPEECH = 'Larm! Polisen tillkallas. Polisen tillkallas.';
export const CALL_DELAY_MS = 4000; // sirenen hinner ljuda innan telefonappen öppnas
export const SPEECH_EVERY_MS = 9000; // rösten upprepas med jämna mellanrum
export const SPEECH_DUCK_MS = 3500; // sirenen sänks medan rösten talar
export const SIREN_DUCK_LEVEL = 0.15;
export const STOP_HOLD_MS = 2000; // håll inne för att stänga av – inte av misstag

export const HOW_IT_WORKS = [
  'Sirenen tjuter på högsta volym och en röst säger att polisen tillkallas.',
  'Telefonappen öppnas med 112 ifyllt – tryck på den gröna luren. Appar får inte ringa 112 helt av sig själva.',
  'Under samtalet tystnar sirenen så att larmoperatören hör dig. Den startar igen när du går tillbaka till appen.',
  'När du ringer 112 får larmcentralen oftast din position automatiskt. Dina koordinater visas också på skärmen.',
];

export const SAY_TO_112 = [
  'Var du är – läs upp koordinaterna eller en adress, gata eller plats.',
  'Vad som händer, och att du behöver polis.',
  'Om någon är skadad.',
];

export const WALK_TIPS = [
  'Berätta för någon vilken väg du går och när du räknar med att vara framme.',
  'Välj upplysta gator där det rör sig människor, även om det tar längre tid.',
  'Ha telefonen laddad och lätt att nå – inte längst ner i väskan.',
  'Lita på magkänslan. Känns det fel: gå in i en butik, en restaurang eller någonstans där det finns folk.',
  'Har du hörlurar – ha ljudet lågt eller ena örat fritt så att du hör omgivningen.',
];

export const SMS_TEXT = (pos: string, link: string) =>
  `Jag känner mig otrygg och har slagit larm. Min position: ${pos}. Karta: ${link}. Ring mig – eller 112 om du inte når mig.`;
