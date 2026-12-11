// Barnstöd – råd till vuxna (Barn i kris – för vuxna) och fliken Nätet i Barnstöd.
//
// Underlag (kontrollerat 2026-12-02):
// - Rädda Barnen, "Stötta ditt barn – råd till dig som är förälder" (version 1.1, 2025): anpassa efter
//   barnets ålder och mognad, börja med vad barnet redan vet, pressa inte barnet att prata, det viktigaste
//   är stödet från de vuxna runt barnet.
// - Krisinformation.se / Lilla Krisinfo: information om kriser skriven för barn. FN:s informationskontor
//   (UNRIC), "Hur man pratar med sina barn om konflikter och krig": yngre barn skiljer inte alltid bilder på
//   skärmen från sin egen verklighet; begränsa nyhetsflödet; det är okej att inte veta allt.
// - 1177, "Sorg hos barn och unga – så ger du stöd": mognad betyder mer än ålder; 3–6-åringar kan tro att det
//   som hänt är deras fel (magiskt tänkande); använd tydliga ord som "död"; behåll rutiner; låt barnet sörja
//   på sitt sätt, även genom lek; en annan trygg vuxen kan behöva stötta om du inte orkar.
// - 1177, "Skilsmässa eller separation när man har barn": berätta tidigt, säg att det inte beror på barnet,
//   låt barnet prata flera gånger, prata inte illa om den andra föräldern, informera förskola och skola,
//   kommunens familjerådgivning, kontakta polis eller socialtjänst vid hot eller våld.
// - Polisen, "Sexuella övergrepp mot barn på nätet" och "Råd till vuxna": spara chattar och användarnamn
//   (skärmdumpar), sluta svara, prata med en vuxen, anmäl tidigt – även om du bara har ett alias.
//   Polisen 114 14, vid akut fara 112.
// - Föräldralinjen (Mind) 020-85 20 00, anonymt, för vuxna som är oroliga för ett barn. Mind gör inte
//   orosanmälningar. BRIS vuxentelefon om barn 0771-50 50 50.
// Fliken Nätet hålls på mönsternivå, utan exempelrepliker (REDO_PLAN #12).
// GRANSKA: barnpsykolog eller kurator (BRIS, Rädda Barnen eller elevhälsan) – åldersråden och fliken Nätet.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Helpline } from './support';

// ---------- Fliken Nätet (för barnet) ----------

export const NET_BULLYING = {
  title: 'Om någon är elak mot dig på nätet',
  intro: 'Det kan vara elaka kommentarer, att någon sprider bilder eller rykten, eller att du stängs ute från en grupp. Det är aldrig ditt fel.',
  steps: [
    'Svara inte tillbaka – det brukar göra det värre.',
    'Spara det som har hänt. Ta en skärmbild innan något tas bort.',
    'Blockera personen och anmäl inlägget i appen eller spelet.',
    'Berätta för en vuxen du litar på, eller ring BRIS.',
  ],
};

export const NET_WARNING = {
  title: 'Om någon beter sig konstigt mot dig',
  intro: 'Ibland låtsas vuxna vara någon annan på nätet. Var extra försiktig om någon du har lärt känna på nätet:',
  signs: [
    'vill att ni ska ha hemligheter, eller säger att du inte får berätta',
    'ger dig presenter, pengar eller saker i spel',
    'vill att ni flyttar till en annan app eller en privat chatt',
    'frågar om din kropp, om bilder eller om att ses',
    'blir arg, hotar eller säger att du kommer få problem',
  ],
  steps: [
    { title: 'Sluta svara', text: 'Du behöver inte vara snäll eller förklara dig. Du får sluta svara när du vill.' },
    { title: 'Spara', text: 'Ta skärmbilder på chatten och personens användarnamn. Det kan behövas som bevis.' },
    { title: 'Blockera', text: 'Blockera personen när du har sparat.' },
    { title: 'Berätta', text: 'Berätta för en vuxen du litar på eller ring BRIS. Du får hjälp, även om du har gjort något du ångrar.' },
    { title: 'Anmäl', text: 'En vuxen kan hjälpa dig att anmäla till polisen. Det går även om du bara vet ett användarnamn.' },
  ],
  notYourFault: 'Det är aldrig ditt fel – det är den som beter sig så som gör fel. Även om du har skickat något, eller inte sa nej direkt.',
};

export const NET_TIPS = [
  'Berätta inte var du bor eller går i skolan för någon du bara känner på nätet.',
  'Skicka aldrig bilder som du inte skulle vilja att andra ser.',
  'Gör dina konton privata, så att bara de du känner kan se dem.',
];

// ---------- Prata om kris (#11, för vuxna) ----------

export const TALK_BASICS = [
  'Ta reda på vad barnet redan vet och har hört. Börja där.',
  'Låt barnets frågor styra. Svara ärligt och kort – barnet frågar mer om det vill veta mer.',
  'Det är okej att säga "det vet jag inte". Ni kan ta reda på det tillsammans, till exempel på Lilla Krisinfo.',
  'Berätta vad vuxna gör för att det ska bli bra, och vad ni gör i familjen för att vara trygga.',
  'Pressa inte barnet att prata. Visa att du finns där när barnet vill.',
  'Barn märker när vuxna är oroliga. Det är okej att visa känslor – säg att du klarar det och tar hand om barnet.',
  'Behåll vardagen: mat, sömn, skola och lek ger trygghet.',
];

export const TALK_AGES: { age: string; points: string[] }[] = [
  {
    age: '3–6 år',
    points: [
      'Använd enkla och konkreta ord. Säg var kriget eller krisen är – och att den inte är här.',
      'Små barn kan tro att något är deras fel. Säg tydligt att det inte är det.',
      'Låt barnet rita, leka och berätta. Det är ofta så små barn bearbetar det de har hört.',
      'Stäng av nyheterna när barnet är i närheten. Bilder på skärmen kan kännas som att det händer här.',
    ],
  },
  {
    age: '7–12 år',
    points: [
      'Barnet har ofta hört saker i skolan eller på nätet. Fråga vad det har hört och rätta det som inte stämmer.',
      'Förklara skillnaden mellan rykten och nyheter från källor man kan lita på.',
      'Titta gärna på barnnyheter tillsammans, till exempel Lilla Aktuellt, och prata om det efteråt.',
      'Ge barnet något att göra: hjälpa till med hemberedskapen, skänka saker eller rita till någon.',
    ],
  },
  {
    age: '13 år och äldre',
    points: [
      'Tonåringar följer ofta nyheter och sociala medier själva. Fråga vad de har sett och hur de tänker.',
      'Ta deras frågor och åsikter på allvar, även när de är svåra eller arga.',
      'Prata om källkritik och om att ta pauser från flödet.',
      'Var uppmärksam om tonåringen drar sig undan, sover dåligt eller verkar mycket orolig länge.',
    ],
  },
];

export const TALK_NEWS = [
  'Begränsa hur mycket nyheter barnet ser, särskilt bilder och filmklipp.',
  'Undvik att ha nyheterna på i bakgrunden när barnen är vakna.',
  'Hjälp äldre barn att stänga av notiser och ta pauser från sociala medier.',
];

// ---------- Sorg och skilsmässa (#13, för vuxna) ----------

export const GRIEF_AGES: { age: string; text: string }[] = [
  { age: 'Små barn (0–3 år)', text: 'Märker att något har förändrats och kan bli rädda för att bli lämnade. Behöver närhet och samma trygga vuxna.' },
  {
    age: 'Förskolebarn (3–6 år)',
    text: 'Förstår inte alltid att döden är för alltid och kan fråga samma sak många gånger. Kan tro att det som hänt är deras fel, på grund av något de tänkt eller känt.',
  },
  {
    age: 'Skolbarn (7–12 år)',
    text: 'Förstår mer, och kan oroa sig för att fler ska dö. Sorgen kan synas som ont i magen, ilska, koncentrationssvårigheter eller att barnet inte vill vara med kompisar.',
  },
  {
    age: 'Tonåringar',
    text: 'Kan dra sig undan och säga att de inte behöver stöd. Det kan ta tid innan de förstår vad förlusten betyder. Fortsätt erbjuda dig, utan att tvinga.',
  },
];

export const GRIEF_HELP = [
  'Använd tydliga ord som "död" och "dog". Ord som "somnat" eller "gått bort" kan göra barnet förvirrat eller rädd.',
  'Svara på barnets frågor, även när de kommer många gånger eller vid oväntade tillfällen.',
  'Låt barnet sörja på sitt sätt. Det är normalt att leka och vara glad en stund, och ledsen nästa.',
  'Behåll vardagens rutiner så gott det går, och ge mycket närhet.',
  'Berätta för förskolan eller skolan, så att de kan vara uppmärksamma.',
  'Orkar du inte själv: be en annan trygg vuxen att finnas där för barnet. Det är okej att du också sörjer.',
];

export const DIVORCE_HELP = [
  'Berätta tillsammans, om ni kan, så snart beslutet är fattat. Säg att ni alltid kommer att vara barnets föräldrar.',
  'Säg tydligt att separationen inte beror på barnet. Många barn tror det.',
  'Barnet behöver ofta prata om det flera gånger. Lyssna, och låt barnet styra hur ofta.',
  'Prata inte illa om den andra föräldern eller hens familj inför barnet.',
  'Barnet har rätt att tycka om båda sina föräldrar. Håll det ni har lovat om när ni ska ses.',
  'Berätta för förskolan eller skolan.',
  'Kommunens familjerådgivning ger samtalsstöd till föräldrar, och samarbetssamtal om barnen.',
  'Känner du dig hotad, eller blir du eller barnet utsatt för våld: kontakta polisen eller socialtjänsten.',
];

export const SEEK_HELP_SIGNS = [
  'Barnet mår mycket dåligt länge, eller blir sämre i stället för bättre.',
  'Barnet slutar äta, sova eller gå till skolan.',
  'Barnet pratar om att inte vilja leva eller skadar sig själv – kontakta vården samma dag. Vid akut fara: ring 112.',
];

// ---------- Föräldraläge (#14, för vuxna) ----------

export const WORRY_SIGNS = [
  'Barnet har förändrats: blivit tyst, arg, ledsen eller rädd på ett nytt sätt.',
  'Sover eller äter mycket sämre, eller har ofta ont i magen eller huvudet.',
  'Drar sig undan kompisar, aktiviteter eller familjen.',
  'Vill inte gå till skolan, eller är ofta borta.',
  'Är hemlighetsfull med mobilen, eller får saker eller pengar som du inte vet var de kommer ifrån.',
  'Har skador som inte förklaras, eller är rädd för att gå hem.',
];

export const ASK_HOW = [
  'Välj ett lugnt tillfälle. Det är ofta lättare att prata sida vid sida – i bilen, på en promenad eller när ni gör något tillsammans.',
  'Berätta vad du har märkt, utan att anklaga, och fråga hur barnet har det.',
  'Lyssna mer än du pratar. Visa att du tål att höra det barnet berättar.',
  'Lova inte att hålla något hemligt. Säg att du kan behöva hjälp av andra vuxna för att barnet ska bli tryggt.',
  'Vill barnet inte prata nu: säg att du finns där, och fråga igen en annan dag.',
];

export const WORRY_FOR_CHILD = [
  'Tror du att ett barn far illa kan du göra en orosanmälan till socialtjänsten i kommunen. Du behöver inte vara säker.',
  'Arbetar du med barn, till exempel i skola, vård eller socialtjänst, är du skyldig att anmäla.',
  'Är barnet i akut fara: ring 112.',
];

export const PARENT_LINES: Helpline[] = [
  { title: '112', text: 'Om ett barn är i akut fara', tel: '112' },
  { title: 'Föräldralinjen (Mind)', text: '020-85 20 00 · för föräldrar och andra vuxna som är oroliga för ett barn. Anonymt', tel: '020852000', url: 'https://mind.se' },
  { title: 'BRIS vuxentelefon om barn', text: '0771-50 50 50 · för dig som är vuxen och orolig för ett barn', tel: '0771505050', url: 'https://www.bris.se' },
  { title: '1177', text: 'Råd om barns hälsa, och var ni kan få vård', tel: '1177', url: 'https://www.1177.se' },
  { title: 'Polisen', text: '114 14 · anmäl brott mot barn, även på nätet', tel: '11414', url: 'https://polisen.se' },
];

export const PARENT_SOURCES = [
  { title: 'Sorg hos barn och unga – så ger du stöd', source: '1177', url: 'https://www.1177.se/barn--gravid/nar-familjelivet-ar-svart/nar-barn-mar-daligt/sorg-hos-barn-och-unga/' },
  {
    title: 'Skilsmässa eller separation när man har barn',
    source: '1177',
    url: 'https://www.1177.se/barn--gravid/nar-familjelivet-ar-svart/att-ma-daligt-som-foralder/skilsmassa-eller-separation-nar-man-har-barn/',
  },
  { title: 'Stötta ditt barn – råd till dig som är förälder', source: 'Rädda Barnen', url: 'https://www.raddabarnen.se' },
  { title: 'Lilla Krisinfo – kriser förklarade för barn', source: 'Krisinformation.se', url: 'https://lilla.krisinformation.se' },
  { title: 'Sexuella övergrepp mot barn på nätet', source: 'Polisen', url: 'https://polisen.se/utsatt-for-brott/polisanmalan/hat-hot-och-vald/sexuella-overgrepp-mot-barn-pa-natet/' },
];

// ---------- Förbered samtalet (Premium) – sparas bara på telefonen ----------

export const PREP_PREFIX = 'parentPrep:';
export const prepKey = (uid?: string | null) => `${PREP_PREFIX}${uid ?? 'guest'}`;

export type ConversationPrep = { noticed: string; say: string; support: string };
export const EMPTY_PREP: ConversationPrep = { noticed: '', say: '', support: '' };

export const PREP_FIELDS: { key: keyof ConversationPrep; title: string; hint: string }[] = [
  { key: 'noticed', title: 'Det här har jag märkt', hint: 'Skriv konkret: vad, när och hur ofta. Det hjälper dig att prata om det du har sett – inte om vad du tror.' },
  { key: 'say', title: 'Så vill jag börja', hint: 'Några ord om varför du vill prata, och en öppen fråga om hur barnet har det.' },
  { key: 'support', title: 'Vem kan jag prata med efteråt?', hint: 'En annan vuxen, Föräldralinjen, BRIS vuxentelefon, skolan eller vårdcentralen.' },
];

const str = (v: unknown) => (typeof v === 'string' ? v : '');

export function normalizePrep(raw: unknown): ConversationPrep {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<ConversationPrep>;
  return { noticed: str(r.noticed), say: str(r.say), support: str(r.support) };
}

export async function loadPrep(uid?: string | null): Promise<ConversationPrep> {
  try {
    const raw = await AsyncStorage.getItem(prepKey(uid));
    return raw ? normalizePrep(JSON.parse(raw)) : EMPTY_PREP;
  } catch {
    return EMPTY_PREP;
  }
}

export async function savePrep(uid: string | null | undefined, prep: ConversationPrep) {
  await AsyncStorage.setItem(prepKey(uid), JSON.stringify(normalizePrep(prep)));
}

export async function deletePrep(uid?: string | null) {
  await AsyncStorage.removeItem(prepKey(uid));
}
