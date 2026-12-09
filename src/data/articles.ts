import type { RootStackParamList } from '../navigation/types';

export type Category = 'feelings' | 'body' | 'relations' | 'help';

export const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'feelings', label: 'Känslor' },
  { key: 'body', label: 'Kropp & sömn' },
  { key: 'relations', label: 'Relationer' },
  { key: 'help', label: 'Få hjälp' },
];

export type ToolLink = {
  [K in keyof RootStackParamList]: { label: string; route: K; params?: RootStackParamList[K] };
}[keyof RootStackParamList];

export type Article = {
  id: string;
  emoji: string;
  title: string;
  summary: string;
  category: Category;
  body: string[];
  tool?: ToolLink;
};

// Korta, allmänna texter. Låt gärna någon med klinisk kunskap granska innan lansering.
export const ARTICLES: Article[] = [
  {
    id: 'anxiety',
    emoji: '🌪️',
    title: 'Ångest – vad är det?',
    summary: 'Kroppens larmsystem, och vad du kan göra när det slår till i onödan.',
    category: 'feelings',
    body: [
      'Ångest är kroppens larmsystem. När hjärnan uppfattar ett hot gör kroppen sig redo att fly eller kämpa: hjärtat slår snabbare, andningen blir snabb, musklerna spänns och tankarna snurrar.',
      'Ibland går larmet igång fast det inte finns någon verklig fara. Det känns obehagligt, men ångest är inte farlig och den går alltid över, även om det inte känns så i stunden.',
      'Det som brukar hjälpa är att andas lugnt med längre utandning än inandning, att lägga märke till det som händer i kroppen utan att kämpa emot, och att inte undvika det man är rädd för. Undvikande ger lättnad på kort sikt men gör ofta ångesten större med tiden.',
      'Om ångesten påverkar din vardag – skolan, jobbet, sömnen eller relationer – är det värt att söka hjälp. Kognitiv beteendeterapi (KBT) har bra effekt vid ångest.',
    ],
    tool: { label: 'Prova fyrkantsandning', route: 'Self-Help Exercises', params: { exercise: 'breathing' } },
  },
  {
    id: 'panic',
    emoji: '💓',
    title: 'Panikattack – så tar du dig igenom den',
    summary: 'Varför den känns så stark, och hur du rider ut den.',
    category: 'feelings',
    body: [
      'En panikattack är en plötslig, mycket stark ångest. Hjärtat rusar, det kan kännas svårt att andas, man kan bli yr, darra eller känna att man tappar kontrollen.',
      'Panikattacker når oftast sin topp inom tio minuter och klingar sedan av. De är skrämmande men inte farliga för kroppen.',
      'Försök att andas långsamt, sätt fötterna i golvet och använd sinnena för att landa i nuet – vad ser, hör och känner du? Säg till dig själv: "Det här är en panikattack. Den går över."',
      'Om det är första gången du får sådana besvär, särskilt med smärta i bröstet, ska du söka vård för att utesluta andra orsaker – ring 1177, eller 112 om det känns akut.',
    ],
    tool: { label: 'Prova jordning 5-4-3-2-1', route: 'Self-Help Exercises', params: { exercise: 'grounding' } },
  },
  {
    id: 'depression',
    emoji: '🌧️',
    title: 'Nedstämdhet och depression',
    summary: 'Skillnaden mellan en tung period och en depression – och vad som hjälper.',
    category: 'feelings',
    body: [
      'Alla har perioder då de känner sig nere. Det är en naturlig reaktion på motgångar, förluster eller stress, och brukar gå över.',
      'Vid en depression håller nedstämdheten i sig nästan varje dag i minst två veckor. Man kan tappa lusten till sådant man brukade tycka om, sova och äta mer eller mindre än vanligt, ha svårt att koncentrera sig och känna sig värdelös eller skyldig.',
      'Något som ofta hjälper är att göra små, konkreta saker som brukar ge glädje eller mening – även när lusten saknas. Känslan följer ofta efter handlingen, inte tvärtom.',
      'Depression går att behandla. Kontakta din vårdcentral eller 1177. Om du har tankar på att inte vilja leva – ring 112 eller Självmordslinjen 90101.',
    ],
    tool: { label: 'Följ ditt mående i humördagboken', route: 'Mood Tracking' },
  },
  {
    id: 'sleep',
    emoji: '😴',
    title: 'Sömn och psykisk hälsa',
    summary: 'Hur sömn och mående hänger ihop, och råd för bättre nätter.',
    category: 'body',
    body: [
      'Sömn och psykisk hälsa påverkar varandra åt båda håll. Dålig sömn gör det svårare att hantera känslor och stress – och oro och nedstämdhet gör det svårare att sova.',
      'Försök att gå upp ungefär samma tid varje dag, även på helger. Det är det viktigaste rådet för att ställa in kroppens klocka.',
      'Ge dig själv en stund att varva ner innan sängen. Dämpa ljuset, lägg undan mobilen och undvik koffein sent på dagen. Om du inte kan somna – gå upp en stund och gör något lugnt.',
      'Har du sovit dåligt i flera veckor och det påverkar dagarna? Kontakta vårdcentralen. Det finns bra behandling för sömnproblem, bland annat KBT för sömn.',
    ],
    tool: { label: 'Mer om stress och återhämtning', route: 'Stress Management' },
  },
  {
    id: 'selfesteem',
    emoji: '🪞',
    title: 'Självkänsla och självmedkänsla',
    summary: 'Att vara snällare mot sig själv – och varför det fungerar.',
    category: 'feelings',
    body: [
      'Många har en inre kritiker som säger hårda saker: "du är inte tillräckligt bra", "du klantar alltid till det". Den rösten är ofta mycket strängare än vi någonsin skulle vara mot en vän.',
      'Självmedkänsla betyder att bemöta sig själv med samma värme som man skulle visa en vän som har det svårt. Det handlar inte om att tycka att allt är bra, utan om att vara på sin egen sida.',
      'Prova nästa gång kritikern hörs: Vad skulle jag säga till en vän i samma situation? Säg det till dig själv. Det kan kännas konstigt i början, men blir lättare med övning.',
    ],
    tool: { label: 'Prova en guidad meditation', route: 'Self-Help Exercises', params: { exercise: 'meditation' } },
  },
  {
    id: 'grief',
    emoji: '🕯️',
    title: 'Sorg',
    summary: 'Det finns inget rätt sätt att sörja.',
    category: 'relations',
    body: [
      'Sorg kan komma efter att någon har dött, men också efter en separation, en flytt eller förlusten av en dröm. Den kan kännas som ledsenhet, ilska, skuld, tomhet eller lättnad – ofta om vartannat.',
      'Sorgen kommer ofta i vågor. Det är normalt att må bättre en dag och sämre nästa, och att sorgen blossar upp vid högtider och årsdagar.',
      'Låt dig sörja på ditt sätt och i din takt. Prata om den du har förlorat, med någon som lyssnar. Ta hand om grundläggande saker som sömn, mat och rörelse.',
      'Om sorgen efter lång tid fortfarande gör det svårt att fungera i vardagen kan det hjälpa att prata med någon på vårdcentralen eller en samtalskontakt.',
    ],
    tool: { label: 'Känner du dig ensam?', route: 'Loneliness' },
  },
  {
    id: 'therapy',
    emoji: '💬',
    title: 'Så fungerar samtalsterapi och KBT',
    summary: 'Vad som händer när man går i terapi, och hur man kommer dit.',
    category: 'help',
    body: [
      'I samtalsterapi träffar du en psykolog, kurator eller psykoterapeut för att prata om det som är svårt och hitta nya sätt att hantera det. Du bestämmer själv hur mycket du vill berätta.',
      'Kognitiv beteendeterapi (KBT) är en vanlig form som fokuserar på samspelet mellan tankar, känslor och beteenden. Ofta får man övningar att göra mellan träffarna. KBT finns också som internetbehandling.',
      'Du kan börja med att kontakta din vårdcentral eller logga in på 1177 och se vad som finns i din region. Unga mellan 13 och 25 kan också vända sig till en ungdomsmottagning.',
    ],
  },
  {
    id: 'whenhelp',
    emoji: '🧭',
    title: 'När ska jag söka hjälp?',
    summary: 'Tecken på att det är dags – och var du vänder dig.',
    category: 'help',
    body: [
      'Det är alltid okej att söka hjälp – du behöver inte må "tillräckligt dåligt" först.',
      'Det är särskilt viktigt att söka hjälp om måendet har varit dåligt i mer än ett par veckor, om det påverkar skola, jobb, sömn eller relationer, eller om du använder alkohol eller droger för att stå ut.',
      'Börja med vårdcentralen eller 1177. Om du har tankar på att ta ditt liv eller skada dig själv – ring 112 eller Självmordslinjen 90101, eller åk till en psykiatrisk akutmottagning.',
    ],
    tool: { label: 'Akut hjälp och vart du kan vända dig', route: 'Crisis Resources' },
  },
  {
    id: 'support',
    emoji: '🤲',
    title: 'Att stötta någon som mår dåligt',
    summary: 'Hur du kan finnas där – och ta hand om dig själv.',
    category: 'relations',
    body: [
      'Det viktigaste är ofta att lyssna utan att försöka lösa allt. "Vad jobbigt att du har det så. Jag finns här" kan betyda mycket.',
      'Om du är orolig för att någon tänker på att ta sitt liv – fråga rakt ut: "Tänker du på att ta ditt liv?" Att fråga ökar inte risken, tvärtom kan det vara en lättnad för den andra att få prata om det.',
      'Lova aldrig att hålla det hemligt om någon är i fara. Hjälp personen att få kontakt med vården, och ring 112 om det är akut.',
      'Glöm inte dig själv. Att stötta någon kan vara tungt – prata med någon du litar på, eller ring 1177 för råd.',
    ],
    tool: { label: 'Stödlinjer och akut hjälp', route: 'Crisis Resources' },
  },
];

export const readingMinutes = (a: Article) =>
  Math.max(1, Math.round(a.body.join(' ').split(/\s+/).length / 180));

// ---- Videor -----------------------------------------------------------------
// Lägg till era egna videolänkar här (titel, källa, beskrivning och url).
// För att spela upp video direkt i appen behövs ett paket som react-native-webview.
export type VideoSource = { title: string; source: string; text: string; url: string };

export const VIDEO_SOURCES: VideoSource[] = [
  { title: '1177', source: 'Sveriges vårdguide', text: 'Filmer och texter om bland annat ångest, sömn och depression. Sök på det ämne du vill veta mer om.', url: 'https://www.1177.se' },
  { title: 'UR Play', source: 'Utbildningsradion', text: 'Gratis dokumentärer och program om psykisk hälsa. Sök på "psykisk hälsa".', url: 'https://urplay.se' },
  { title: 'Mind', source: 'Ideell organisation', text: 'Material och kampanjer om psykisk hälsa och suicidprevention.', url: 'https://mind.se' },
  { title: 'UMO', source: 'Ungdomsmottagning på nätet', text: 'Filmer för dig mellan 13 och 25 om kropp, känslor och relationer.', url: 'https://www.umo.se' },
];
