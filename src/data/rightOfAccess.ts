// Allemansrätten och vildmarksvett – vad du får och inte får göra i naturen, och hur du eldar säkert.
//
// Underlag (kontrollerat 2026-12-02): Naturvårdsverket, "Allemansrätten" och "Så gör vi allemansrätt"
// (tältning, eldning, hundar i naturen, plocka blommor, bär och svamp, på vatten, hemfridszon,
// odlad mark och hagar, husvagn, husbil och taktält). Texterna är skrivna med egna ord.
// https://www.naturvardsverket.se/allemansratten
// GRANSKA: kontrollera mot Naturvårdsverket inför varje säsong – särskilt reglerna om eldning.

export const ACCESS_INTRO =
  'Allemansrätten ger alla möjlighet att röra sig fritt i naturen. Den bygger på hänsyn: inte störa, inte förstöra – varken för markägaren, djuren eller andra människor.';

export type AccessSection = { id: string; emoji: string; title: string; items: string[] };

export const ACCESS_SECTIONS: AccessSection[] = [
  {
    id: 'allowed',
    emoji: '✅',
    title: 'Det här får du göra',
    items: [
      'Gå, cykla och rida i naturen, men inte över tomter, odlad mark eller planterad skog.',
      'Tälta en eller två nätter på samma plats, en bra bit från bostadshus. Två–tre tält går bra – fler kräver markägarens lov.',
      'Plocka bär, svamp och blommor som inte är fridlysta.',
      'Bada, gå i land och tillfälligt förtöja eller ankra vid stränder som inte hör till någons tomt.',
    ],
  },
  {
    id: 'notAllowed',
    emoji: '🚫',
    title: 'Det här får du inte göra',
    items: [
      'Gå in på hemfridszonen – området närmast ett hus där de boende ska få vara ostörda. Den har ingen fast storlek.',
      'Gå över åkrar eller vall med gröda. Betesmark går att korsa om du inte stör djuren och stänger grindarna.',
      'Bryta kvistar, ta näver eller bark från levande träd, eller fälla träd – inte heller döda.',
      'Plocka fridlysta växter, eller gräva upp växter, lökar och rötter.',
      'Köra bil, husbil eller husvagn i terrängen, eller ställa upp fordonet i skogen eller på stranden.',
      'Lämna skräp. Ta med allt hem, även matrester.',
    ],
  },
  {
    id: 'dogs',
    emoji: '🐕',
    title: 'Hundar',
    items: [
      'Mellan 1 mars och 20 augusti ska hunden hållas kopplad – det är då djuren får ungar.',
      'Resten av året får hunden vara lös bara om du ser den och kan kalla in den.',
      'Koppla alltid hunden nära betande djur och i renbetesland, och i nationalparker och naturreservat.',
    ],
  },
  {
    id: 'water',
    emoji: '🛶',
    title: 'Båt, kanot och kajak',
    items: [
      'Du får gå i land och ankra eller förtöja ett enstaka dygn vid strand som inte hör till en tomt.',
      'En brygga utanför en tomt får användas tillfälligt – flytta dig om ägaren kommer.',
      'Gå inte i land i fågel- och sälskyddsområden under den tid som skyltarna anger.',
    ],
  },
];

/** Eldning – egen del, eftersom det är där olyckor och de flesta fel sker. */
export const FIRE_RULES = [
  'Allemansrätten ger ingen självklar rätt att elda. Ta reda på vad som gäller där du är.',
  'Vid eldningsförbud är det förbjudet att elda. Grillning på fasta grillplatser kan vara tillåtet – men inte vid skärpt eldningsförbud.',
  'Använd en fast grillplats, eller elda på grus eller sand.',
  'Elda aldrig på berghällar eller stora stenar – de kan spricka och skadas för alltid.',
  'Elda inte på mossa, torvmark eller jordig skogsmark, och inte nära myrstackar eller stubbar.',
  'Ta bara pinnar, grenar och kottar som ligger på marken.',
  'Ha vatten till hands. Släck helt och krafsa i askan så att ingen glöd finns kvar innan du går.',
];

export const FIRE_BAN_NOTE = 'Det är kommunen eller länsstyrelsen som beslutar om eldningsförbud. Brandrisken kan vara hög även när det inte finns något förbud.';

export const ACCESS_LINKS = [
  { title: 'Eldningsförbud just nu – karta', source: 'Krisinformation.se', url: 'https://www.krisinformation.se/detta-kan-handa/gras--och-skogsbrand/eldningsforbud' },
  { title: 'Brandriskprognoser', source: 'SMHI', url: 'https://www.smhi.se/kunskapsbanken/meteorologi/brandriskprognoser-1.4821' },
  { title: 'Allemansrätten', source: 'Naturvårdsverket', url: 'https://www.naturvardsverket.se/allemansratten' },
];
