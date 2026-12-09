import AsyncStorage from '@react-native-async-storage/async-storage';

// Information om visselblåsarlagen (lag 2021:890). Allmän information – inte juridisk rådgivning.
// Låt gärna en jurist granska texterna innan lansering.

export type InfoSection = { emoji: string; title: string; body: string[] };

export const RIGHTS: InfoSection[] = [
  {
    emoji: '📣',
    title: 'Vad är visselblåsning?',
    body: [
      'Att rapportera om missförhållanden som du har fått kännedom om i ett arbetsrelaterat sammanhang, och som det finns ett allmänintresse av att de kommer fram. Det kan till exempel gälla brott, fusk, korruption, fara för hälsa eller miljö, eller överträdelser av viss EU-rätt.',
      'Personliga arbetsmiljöfrågor, som en konflikt med en kollega, omfattas oftast inte av lagen. Då är facket, skyddsombudet eller HR rätt väg.',
    ],
  },
  {
    emoji: '🛡️',
    title: 'Vem skyddas?',
    body: [
      'Arbetstagare, arbetssökande, praktikanter, volontärer, inhyrd personal, egenföretagare, styrelseledamöter, aktieägare och andra som arbetar under en verksamhets kontroll – även efter att anställningen har upphört.',
      'Skyddet gäller också den som hjälper dig att rapportera, och dina kollegor och anhöriga.',
    ],
  },
  {
    emoji: '⚖️',
    title: 'Vilket skydd har du?',
    body: [
      'Arbetsgivaren får inte hindra dig från att rapportera och får inte utsätta dig för repressalier – till exempel uppsägning, omplacering eller trakasserier – för att du har rapporterat.',
      'Under vissa förutsättningar kan du inte heller hållas ansvarig för att ha brutit mot tystnadsplikt.',
      'Bryter arbetsgivaren mot förbuden kan du ha rätt till skadestånd.',
      'Ett villkor är att du hade fog för att tro att informationen var sann när du rapporterade.',
    ],
  },
];

export const CHANNELS: InfoSection[] = [
  {
    emoji: '🏢',
    title: 'Intern rapporteringskanal',
    body: [
      'Arbetsgivare med minst 50 anställda ska ha en intern kanal för visselblåsning. Fråga HR eller leta på intranätet.',
      'Du ska få ett kvitto inom sju dagar och återkoppling om vad som görs inom tre månader.',
    ],
  },
  {
    emoji: '🏛️',
    title: 'Extern kanal hos en myndighet',
    body: [
      'Flera myndigheter tar emot rapporter inom sina områden, till exempel Arbetsmiljöverket, Finansinspektionen, Integritetsskyddsmyndigheten och Konkurrensverket.',
      'Du får vända dig direkt till en myndighet – du behöver inte rapportera internt först. Arbetsmiljöverket har information om lagen och vilka myndigheter som tar emot rapporter.',
    ],
  },
  {
    emoji: '📰',
    title: 'Offentliggörande',
    body: [
      'I vissa fall skyddas du även om du går ut offentligt, till exempel om en rapport inte har lett till åtgärder, om det finns en överhängande fara för allmänintresset eller risk för repressalier.',
      'Arbetar du i offentlig sektor har du dessutom meddelarfrihet: du får lämna uppgifter till media för publicering, och arbetsgivaren får inte efterforska vem du är.',
    ],
  },
];

export const SUPPORT = [
  { emoji: '🤝', text: 'Facket kan ge råd och stöd – och ibland juridisk hjälp.' },
  { emoji: '⚖️', text: 'En jurist kan hjälpa dig att förstå vad som gäller i just ditt fall.' },
  { emoji: '🩺', text: 'Att visselblåsa kan vara mycket påfrestande. Företagshälsovården, vårdcentralen och 1177 finns för dig.' },
];

export const DOC_TIPS = [
  'Skriv ner vad som hände så snart som möjligt – sakligt och med datum, tid och plats.',
  'Notera vilka som var med och kan ha sett eller hört något.',
  'Spara kopior av egna mejl och meddelanden som rör händelsen.',
  'Ta inte med dig handlingar som omfattas av sekretess utan att först veta vad som gäller – fråga facket eller en jurist.',
];

// ---- Egen dokumentation (bara på telefonen) ---------------------------------------
export type DocEntry = {
  id: string;
  date: string; // ÅÅÅÅ-MM-DD
  place: string;
  what: string;
  people: string;
  images: string[]; // data:-URI:er, sparas bara på telefonen
  createdAt: number;
};

// Sparas bara lokalt och ingår i "Rensa data på telefonen" (prefixet finns i userData.ts).
export const NOTES_KEY = 'whistleNotes:local';
export const MAX_IMAGES = 3;

export async function loadNotes(): Promise<DocEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(NOTES_KEY);
    return raw ? (JSON.parse(raw) as DocEntry[]) : [];
  } catch {
    return [];
  }
}

export async function saveNotes(notes: DocEntry[]) {
  await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Text att dela med t.ex. facket eller en jurist (utan bilder). */
export function notesToText(notes: DocEntry[]) {
  const sorted = [...notes].sort((a, b) => a.date.localeCompare(b.date));
  return [
    'Min dokumentation',
    ...sorted.map((n) =>
      [
        '',
        `Datum: ${n.date}`,
        n.place ? `Plats: ${n.place}` : '',
        `Vad hände: ${n.what}`,
        n.people ? `Personer som var med: ${n.people}` : '',
        n.images.length ? `(${n.images.length} bild${n.images.length === 1 ? '' : 'er'} sparade på telefonen)` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    ),
  ].join('\n');
}
