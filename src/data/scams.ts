// Bedrägerier (REDO_PLAN.md Fas 3 #29) – gratis. Beskrivet på mönsternivå: hur bedrägerierna brukar gå till,
// varningstecken och vad du gör om du har drabbats. Inga exempelmanus.
//
// Underlag (kontrollerat 2026-12-05):
// - Polisen, "Telefonbedrägerier" (polisen.se/telefonbedragerier) och vykortet "Skydda dig mot telefonbedrägerier":
//   Polisen ringer aldrig och ber dig legitimera dig med BankID och hämtar aldrig kort hemma, numret kan vara förfalskat,
//   ring 112 vid pågående brott och annars 114 14, spara numret du blev uppringd från, kontakta din bank direkt.
// - Bankernas säkerhetssidor (Handelsbanken, Swedbank, Nordea, SEB): kontakta banken direkt, spärra kort och
//   BankID (Mobilt BankID i appen), polisanmäl och spara diarienumret, använd aldrig BankID för att någon ber dig.
// - Svenska Bankföreningens sida om bedrägerier gick inte att nå (404). Konsumentverkets Hallå konsument länkas.
// Texterna är skrivna med egna ord.
// GRANSKA: Polisen eller en bank – särskilt de gyllene reglerna och stegen om du har drabbats.

export const SCAM_INTRO =
  'Bedragare är skickliga och har ofta bråttom. Vem som helst kan bli lurad – det handlar inte om att vara dum. Det viktigaste är att känna igen mönstren och att våga lägga på.';

/** De regler som stoppar de flesta bedrägerier. */
export const GOLDEN_RULES = [
  'Använd aldrig BankID för att någon som har kontaktat dig ber dig om det.',
  'Polisen och banken ber dig aldrig flytta pengar, lämna ut koder eller ge bort ditt kort. De hämtar aldrig kort eller värdesaker hemma hos dig.',
  'Numret i telefonen kan vara förfalskat. Lägg på och ring själv upp på numret du hittar på bankens eller myndighetens webbplats.',
  'Klicka inte på länkar i sms eller mejl som vill att du loggar in, betalar eller "uppdaterar" något.',
  'Låt aldrig någon du inte känner styra din dator eller telefon på distans.',
  'Känner du dig stressad eller skrämd – det är ett tecken i sig. Lägg på och prata med någon du litar på.',
];

export type ScamType = { id: string; emoji: string; title: string; how: string; signs: string[] };

export const SCAM_TYPES: ScamType[] = [
  {
    id: 'phone',
    emoji: '📞',
    title: 'Bluffsamtal',
    how: 'Någon ringer och säger att den är från banken, polisen eller en myndighet. Ofta påstås att ditt konto är i fara.',
    signs: ['Det är bråttom och du ska inte prata med någon annan.', 'Du ombeds legitimera dig med BankID, flytta pengar till ett "säkert konto" eller lämna ut koder.', 'Någon erbjuder sig att komma hem och hämta ditt kort.'],
  },
  {
    id: 'sms',
    emoji: '💬',
    title: 'Falska sms och mejl',
    how: 'Meddelandet ser ut att komma från ett paketbud, en myndighet eller din bank, och innehåller en länk.',
    signs: ['Du ska betala en liten avgift, logga in eller bekräfta dina uppgifter.', 'Avsändaren hotar med att något stängs eller försvinner.', 'Länken går till en adress som inte är den riktiga.'],
  },
  {
    id: 'bankid',
    emoji: '🔐',
    title: 'BankID-bedrägerier',
    how: 'Bedragaren försöker få dig att öppna BankID, så att hen kan logga in på din bank eller skriva under något i ditt namn.',
    signs: ['Någon ber dig öppna BankID medan ni pratar.', 'BankID visar en tjänst du inte själv har valt.', 'Du får en QR-kod att skanna från någon du inte känner.'],
  },
  {
    id: 'romance',
    emoji: '💔',
    title: 'Kärleksbedrägerier',
    how: 'Du får kontakt med någon på nätet som snabbt blir väldigt förälskad. Ni har aldrig träffats, men efter en tid behöver personen pengar.',
    signs: ['Personen kan aldrig träffas eller videoprata.', 'Det uppstår plötsliga problem – sjukdom, resa, tull eller en investering – som kräver pengar.', 'Du ombeds hålla relationen hemlig för familj och vänner.'],
  },
];

export const IF_SCAMMED = [
  'Ring din bank direkt. De flesta banker har spärrservice dygnet runt. Ju snabbare, desto bättre.',
  'Spärra kort och BankID. Mobilt BankID kan du ofta spärra själv i bankens app.',
  'Pågår brottet just nu – ring 112. Annars polisanmäler du på 114 14 eller polisen.se.',
  'Spara numret som ringde, sms, mejl och kvitton. Skriv upp diarienumret från polisen – banken behöver det.',
  'Byt lösenord om du har lämnat ut något, och kontrollera dina konton de närmaste veckorna.',
  'Prata med någon. Det är bedragaren som har gjort fel, inte du.',
];

export const SCAM_LINKS = [
  { title: 'Skydda dig mot telefonbedrägerier', source: 'Polisen', url: 'https://polisen.se/telefonbedragerier' },
  { title: 'Hallå konsument', source: 'Konsumentverket', url: 'https://www.hallakonsument.se' },
];
