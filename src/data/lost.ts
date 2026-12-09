// Gå vilse (REDO_PLAN.md Fas 3 #22) – barnläge och vuxenläge. Gratis och i ALWAYS_FREE.
//
// Underlag (kontrollerat 2026-12-05):
// - Polisen, polisregion Nord: "Råd till dig som planerar att plocka bär eller svamp" (31 juli 2026) –
//   laddad mobil och powerbank, 112-appen (SOS Alarm ser koordinaterna), färgglada kläder, visselpipa,
//   gå inte ensam, behåll lugnet, vänta inte med 112, stanna högt eller öppet, stanna på väg eller stig,
//   gå mot sirener, dela plats i realtid.
// - Skogen i Skolan, "Att gå vilse" (STOP: stanna, tänk, orientera, planera; små barn kramar ett träd).
// - Friluftsfrämjandet via TT och SVT: krama ett träd, visselpipa, gör något som syns, stanna tills du hittas.
// - Hug-a-Tree and Survive (San Diego): barn ska veta att de inte är i trubbel och svara när någon ropar.
// - Missing People Sweden: frivilliga som hjälper till att söka – efter polisanmälan.
// Texterna är skrivna med egna ord. Råden om batteri och värme bygger på allmän friluftskunskap.
// GRANSKA: Polisen eller fjällräddningen och Missing People Sweden.

export type LostCard = { emoji: string; title: string; text: string };

/** Barnläget: korta meningar och stora bilder. Läs dem tillsammans före turen. */
export const CHILD_INTRO = 'Om du inte hittar dina vuxna i skogen:';

export const CHILD_CARDS: LostCard[] = [
  { emoji: '🛑', title: 'Stanna', text: 'Stå still där du är. Gå inte och leta – då är du lättare att hitta.' },
  { emoji: '🌳', title: 'Krama ett träd', text: 'Hitta ett träd nära dig och stanna vid det. Trädet är din kompis tills någon kommer.' },
  { emoji: '📣', title: 'Ropa och lyssna', text: 'Ropa högt eller blås i visselpipan. När någon ropar ditt namn – svara! De letar efter dig.' },
  { emoji: '🧡', title: 'Syns', text: 'Häng upp något färgglatt på en gren, eller lägg pinnar i ett stort kryss på marken.' },
  { emoji: '🧥', title: 'Håll dig varm', text: 'Ta på allt du har. Sitt på din jacka eller på granris – inte direkt på marken.' },
  { emoji: '💛', title: 'Du har inte gjort fel', text: 'Ingen är arg på dig. Alla vill bara att du ska komma hem.' },
];

export const CHILD_FOR_ADULTS = [
  'Läs korten tillsammans med barnet innan ni går ut, och öva att krama ett träd.',
  'Ge barnet en visselpipa och färgglada kläder.',
  'Berätta att den som ropar barnets namn vill hjälpa – även om det är en främling som letar.',
];

/** STOP – det första du gör när du inser att du har gått vilse. */
export const STOP_STEPS: LostCard[] = [
  { emoji: 'S', title: 'Stanna', text: 'Stanna och försök behålla lugnet. Gå inte runt – du kan hamna ännu längre bort.' },
  { emoji: 'T', title: 'Tänk', text: 'Hur kom du hit? Hur länge har du gått, och åt vilket håll?' },
  { emoji: 'O', title: 'Orientera', text: 'Titta på kartan i mobilen eller på papper, och lyssna efter vägar, vatten eller röster.' },
  { emoji: 'P', title: 'Planera', text: 'Bestäm vad du gör: larma, stanna och vänta – eller gå bara om du säkert vet vägen.' },
];

export const IF_LOST = [
  'Vänta inte för länge med att ringa 112. Ring hellre en gång för mycket.',
  'Ring gärna via 112-appen – då ser SOS Alarm var du är.',
  'Stanna om du kan på en högt belägen eller öppen plats där du syns bra.',
  'Kommer du fram till en väg eller en större stig – stanna kvar på den.',
  'Hör du sirener eller trafik, gå mot ljudet om det går.',
  'Gör dig synlig och hörbar: häng upp något färgglatt och vissla eller slå en pinne mot ett träd.',
  'Spara batteri: dämpa skärmen, stäng appar du inte behöver och ring bara när det behövs.',
  'Håll dig varm och torr. Sätt dig på ris eller en ryggsäck, inte direkt på marken.',
];

export const BEFORE_YOU_GO = [
  'Ladda mobilen och ta med en powerbank.',
  'Ladda ner 112-appen.',
  'Ta med vatten, något att äta och extra varma kläder.',
  'Ha färgglada kläder eller en reflexväst.',
  'Ta med kompass och visselpipa.',
  'Gå helst inte ensam. Berätta för någon var du ska och när du tänker vara tillbaka.',
  'Dela gärna din plats i realtid med någon via kartappen.',
];

/** Om någon annan har försvunnit. */
export const SOMEONE_MISSING = [
  'Ring 112 direkt om du tror att någons liv eller hälsa är i fara. Det finns ingen regel om att vänta.',
  'Berätta var och när personen sågs senast, vad hen har på sig, om hen har mediciner eller sjukdomar och vilket mobilnummer hen har.',
  'Gör som polisen säger. När polisen vet om försvinnandet kan frivilliga, till exempel Missing People, hjälpa till att söka.',
];

export const LOST_LINKS = [
  { title: 'Råd när du ska ut i skogen', source: 'Polisen', url: 'https://polisen.se/aktuellt/nyheter/nord/2026/juli/rad-till-dig-som-planerar-att-plocka-bar-eller-svamp/' },
  { title: 'Missing People Sweden', source: 'Frivilliga som söker efter försvunna', url: 'https://missingpeople.se' },
];
