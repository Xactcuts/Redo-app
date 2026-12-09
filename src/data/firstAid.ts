// Första hjälpen – främst vid psykisk ohälsa, plus det viktigaste från vanlig första hjälpen.
// Låt gärna någon med medicinsk/klinisk kunskap granska texterna innan lansering.

export type Guide = {
  emoji: string;
  title: string;
  urgent?: boolean;
  steps: string[];
  /** Nummer som visas som knappar under stegen. Appen frågar alltid innan den ringer. */
  calls?: { title: string; tel: string }[];
  /** Visa en knapp till HLR-skärmen. */
  openCpr?: boolean;
  /** Källa som visas under stegen. */
  source?: string;
  /** Visa en länk till skärmen Hjälp någon annan. */
  helpOthers?: boolean;
};

export const GUIDES: Guide[] = [
  {
    emoji: '🤝',
    title: 'Fem steg när någon mår psykiskt dåligt',
    steps: [
      'Närma dig: Välj en lugn stund och säg vad du har märkt: "Jag har märkt att du verkar ledsen. Hur har du det?"',
      'Bedöm läget: Finns det risk att personen skadar sig själv eller någon annan? Fråga rakt ut. Vid akut fara – ring 112.',
      'Lyssna utan att döma: Låt personen prata klart. Visa att du förstår, även om du inte håller med. Undvik råd som "rycka upp sig".',
      'Stötta och informera: Säg att det går att få hjälp och att det inte är personens fel. Erbjud praktisk hjälp.',
      'Uppmuntra till hjälp: Föreslå vårdcentralen, 1177 eller en stödlinje. Erbjud dig att följa med eller sitta bredvid när hen ringer.',
    ],
  },
  {
    emoji: '🆘',
    title: 'Om någon har självmordstankar',
    urgent: true,
    helpOthers: true,
    steps: [
      'Fråga rakt ut: "Tänker du på att ta ditt liv?" Att fråga ökar inte risken – det kan vara en lättnad att få säga det.',
      'Ta det på allvar och lyssna. Säg att du är glad att personen berättar.',
      'Lämna inte personen ensam om du är orolig för hennes eller hans säkerhet just nu.',
      'Om det är säkert: hjälp till att ta bort sådant som kan användas för att skada sig.',
      'Ring 112 vid akut fara. Annars: ring Självmordslinjen 90101 tillsammans, eller följ med till en psykiatrisk akutmottagning.',
      'Lova inte att hålla det hemligt när någon är i fara.',
    ],
  },
  {
    emoji: '💓',
    title: 'Om någon har en panikattack',
    steps: [
      'Var lugn själv och tala lugnt och enkelt. Säg: "Jag är här. Det här går över."',
      'Undvik att säga "lugna ner dig" – det brukar inte hjälpa.',
      'Andas tillsammans: långsamt in genom näsan, ännu långsammare ut genom munnen.',
      'Hjälp personen att landa: "Känn fötterna mot golvet. Vad ser du runt omkring dig?"',
      'Om det är första gången, om personen har ont i bröstet eller om du är osäker – ring 112 eller 1177.',
    ],
  },
  {
    emoji: '🍷',
    title: 'Om någon har tagit för mycket alkohol, droger eller läkemedel',
    urgent: true,
    steps: [
      'Ring 112 om personen är svår att väcka, andas konstigt, har kramper eller om du är osäker.',
      'Om personen är medvetslös men andas normalt: lägg hen i stabilt sidoläge och håll koll på andningen.',
      'Lämna inte personen ensam.',
      'Framkalla inte kräkning och ge inget att äta eller dricka.',
      'Ta reda på vad och hur mycket som tagits om det går – visa förpackningar för ambulanspersonalen.',
      'Frågor när det inte är akut: Giftinformationscentralen 010-456 67 00.',
    ],
  },
  {
    emoji: '🩹',
    title: 'Om någon har skadat sig själv',
    urgent: true,
    steps: [
      'Var lugn och bemöt personen utan att döma eller skälla. Skam gör det svårare att söka hjälp.',
      'Vid blödning: tryck med en ren kompress eller tygbit direkt på såret och håll trycket.',
      'Ring 112 om det blöder mycket, om såret är djupt eller om personen har tagit något.',
      'Är du osäker på hur allvarligt det är – ring 1177 för råd.',
      'När det akuta är över: prata om vad som hände och hjälp personen att få stöd.',
    ],
  },
  {
    emoji: '🚑',
    title: 'Grundläggande första hjälpen och HLR',
    urgent: true,
    steps: [
      'Se till att du själv och andra är i säkerhet.',
      'Ring 112. Larmoperatören hjälper dig steg för steg – sätt telefonen på högtalare.',
      'Kontrollera om personen är vaken och andas normalt (titta, lyssna och känn i högst tio sekunder).',
      'Andas normalt men går inte att väcka: stabilt sidoläge. Håll koll på andningen tills hjälp kommer.',
      'Andas inte normalt: starta HLR. Tryck hårt och snabbt mitt på bröstet, 5–6 cm djupt, 100–120 gånger per minut. Har du lärt dig inblåsningar: 30 tryck, 2 inblåsningar. Annars: bara tryck. Barn: börja med 5 inblåsningar och fortsätt sedan 15:2 – se HLR i appen.',
      'Fortsätt tills ambulansen tar över eller personen börjar andas. Använd hjärtstartare om det finns en – den talar om vad du ska göra.',
    ],
  },
];

// ---- Kroppen: akuta sjukdomsfall och skador (fliken "Kroppen") ----------------------------------
//
// Underlag (kontrollerat 2026-12-02):
// - 1177, Stroke (AKUT-testet): 1177.se/sjukdomar--besvar/hjarna-och-nerver/stroke-och-blodkarl-i-hjarnan/stroke/
// - 1177, Hjärtinfarkt, Kärlkramp och Ont i bröstet (ring 112 vid stark smärta som inte går över inom 15 min).
// - 1177, Allergisk chock – anafylaxi (adrenalinpenna i lårets utsida, kan upprepas efter 10–15 min).
// - 1177, Brännskador (kyl med svalt vatten i 15 minuter, aldrig is eller snö).
// - 1177, Förgiftning, och Giftinformationscentralen 010-456 67 00 (dygnet runt).
// - 1177, Så gör du vid nedkylning, och Köldskador.
// - 1177, Värmeslag (kyl med vatten 15–18 grader).
// - 1177, Huggormsbett (håll dig stilla, ta av ringar och klocka, ring 112).
// - 1177, Epilepsi (inget i munnen, håll inte fast, stabilt sidoläge efteråt).
// - 1177, Insulinkänning vid diabetes (druvsocker till den som är vaken, inget i munnen vid medvetslöshet).
// - Luftvägsstopp och HLR på barn och spädbarn: se src/data/cpr.ts (HLR-rådet). Upprepas inte här.
// GRANSKA: läkare eller sjuksköterska – särskilt gränserna för när man ska ringa 112 och råden om epilepsi och huggorm.

const R112 = { title: '112', tel: '112' };
const R1177 = { title: '1177', tel: '1177' };
const GIC = { title: 'Giftinformationscentralen', tel: '0104566700' };

export const BODY_GUIDES: Guide[] = [
  {
    emoji: '🧠',
    title: 'Stroke – gör AKUT-testet',
    urgent: true,
    steps: [
      'A – Ansikte: be personen le och visa tänderna. Hänger ena mungipan? Ring 112.',
      'K – Kroppsdel: be personen lyfta båda armarna och hålla dem uppe i tio sekunder. Sjunker ena armen? Ring 112.',
      'U – Uttal: be personen upprepa en enkel mening. Sluddrar hen eller hittar inte orden? Ring 112.',
      'T – Tid: ring 112 direkt, även om symtomen är lindriga eller har gått över. Ju snabbare behandling, desto mindre skada.',
      'Andra tecken kan vara plötslig yrsel, synbortfall, svårt att gå eller en plötslig, mycket svår huvudvärk.',
      'Ge inget att äta eller dricka. Notera när symtomen började – det är viktigt för vården.',
    ],
    calls: [R112],
    source: '1177 – Stroke',
  },
  {
    emoji: '💔',
    title: 'Hjärtinfarkt',
    urgent: true,
    steps: [
      'Typiskt är ett tryck eller en smärta mitt i bröstet som inte går över. Den kan stråla ut i armarna, ryggen, halsen eller käken.',
      'Personen kan också bli andfådd, kallsvettig, illamående och rädd. Hos äldre och personer med diabetes kan symtomen vara diffusa, som stark trötthet.',
      'Ring 112 direkt vid misstanke om hjärtinfarkt, eller om en stark, tryckande smärta i bröstet inte går över inom 15 minuter.',
      'Låt personen sitta halvsittande och vila. Lossa åtsittande kläder. Personen ska inte köra bil själv.',
      'Stanna hos personen. Slutar hen andas normalt: starta HLR och be någon hämta en hjärtstartare.',
    ],
    calls: [R112],
    openCpr: true,
    source: '1177 – Hjärtinfarkt, Ont i bröstet',
  },
  {
    emoji: '🐝',
    title: 'Allergisk chock (anafylaxi)',
    urgent: true,
    steps: [
      'Tecken: klåda som sprider sig, nässelutslag, svullnad i läppar, tunga eller svalg, svårt att andas, yrsel och svimningskänsla.',
      'Har personen en adrenalinpenna: ta den direkt, i lårets utsida. Det går bra genom byxorna.',
      'Ring 112.',
      'Blir det inte bättre efter 10–15 minuter kan adrenalinpennan tas igen, om det finns en till.',
      'Har personen svårt att andas: låt hen sitta upp. Känner hen sig svimfärdig: låt hen ligga med benen högt.',
      'Ta adrenalinet först – tabletter mot allergi och astmamedicin tar för lång tid att verka.',
    ],
    calls: [R112],
    source: '1177 – Allergisk chock',
  },
  {
    emoji: '🔥',
    title: 'Brännskador',
    steps: [
      'Kyl genast med svalt vatten i 15 minuter. Använd aldrig is eller snö.',
      'Kyl inte längre än så, särskilt inte barn – det ökar risken för nedkylning. Håll resten av kroppen varm.',
      'Ta av smycken och klockor nära skadan innan det svullnar. Dra inte bort kläder som har fastnat i huden.',
      'Täck skadan löst med en ren, fuktig duk eller plastfolie.',
      'Ring 112 vid stora brännskador, brännskador i ansiktet eller luftvägarna, elskador eller om ett litet barn har bränt sig på en större yta.',
      'Är du osäker på hur allvarligt det är: ring 1177.',
    ],
    calls: [R112, R1177],
    source: '1177 – Brännskador',
  },
  {
    emoji: '☠️',
    title: 'Förgiftning',
    urgent: true,
    steps: [
      'Är personen medvetslös, mycket dåsig, har svårt att andas eller kramper: ring 112 direkt.',
      'Annars: ring Giftinformationscentralen, 010-456 67 00, dygnet runt. Vänta inte på att symtom ska komma.',
      'Framkalla inte kräkning. Det behövs sällan och kan göra skadan värre.',
      'Ge inte mjölk, kol eller annat utan att ha frågat Giftinformationscentralen först.',
      'Spara förpackningen eller det som personen har fått i sig, och ta med den till vården.',
    ],
    calls: [R112, GIC],
    source: '1177 – Förgiftning, Giftinformationscentralen',
  },
  {
    emoji: '🥶',
    title: 'Nedkylning',
    steps: [
      'Lätt nedkylning: ta personen i lä och inomhus om det går. Byt till torra kläder och linda in i filtar, med något isolerande under.',
      'Ge varm, söt dryck om personen är vaken och kan svälja.',
      'Lämna inte en nedkyld person ensam.',
      'Kraftig nedkylning – personen är förvirrad, slutar huttra eller är medvetslös: ring 112.',
      'Hantera personen varsamt och håll hen liggande plant. Onödiga rörelser kan ge hjärtstopp.',
      'Andas personen inte normalt, eller är du osäker: starta HLR. En kraftigt nedkyld person kan se död ut men ändå överleva.',
    ],
    calls: [R112],
    openCpr: true,
    source: '1177 – Så gör du vid nedkylning',
  },
  {
    emoji: '🥵',
    title: 'Värmeslag',
    urgent: true,
    steps: [
      'Värmeslag är livshotande, särskilt för små barn och personer över 65 år. Tecken kan vara hög kroppstemperatur, förvirring, illamående och yrsel.',
      'Ring 112 om personen är mycket påverkad.',
      'Flytta personen till skugga eller ett svalt rum och ta av kläder.',
      'Håll huden fuktig med vatten som är 15–18 grader och använd fläkt. Kallare vatten kan göra att värmen stannar kvar i kroppen.',
      'Ge något svalt att dricka om personen är vaken och kan svälja.',
    ],
    calls: [R112],
    source: '1177 – Värmeslag',
  },
  {
    emoji: '🐍',
    title: 'Huggormsbett',
    steps: [
      'Ring 112 om du tror att någon har blivit biten. Personen behöver vård på sjukhus.',
      'Håll personen så stilla som möjligt – giftet sprids fortare vid ansträngning. Bär hellre än att låta hen gå.',
      'Håll den bitna kroppsdelen stilla. Ta av ringar, klockor och skor innan det svullnar.',
      'Skär inte i såret, sug inte ut giftet och lägg inte på något åtsittande förband.',
      'Bettet syns ibland som två små prickar, 6–9 mm från varandra, men det kan också vara svårt att se.',
    ],
    calls: [R112],
    source: '1177 – Huggormsbett',
  },
  {
    emoji: '⚡',
    title: 'Epileptiskt anfall',
    steps: [
      'Håll dig lugn och notera hur länge anfallet pågår.',
      'Skydda huvudet med något mjukt och flytta undan saker som personen kan slå sig på. Lossa åtsittande kläder runt halsen.',
      'Lägg aldrig något i munnen, och försök inte hålla fast armar och ben.',
      'När krampen har släppt: lägg personen i stabilt sidoläge och stanna kvar tills hen är vaken.',
      'Ring 112 om anfallet varar längre än några minuter, om ett nytt anfall kommer direkt, om personen har skadat sig, inte vaknar, har svårt att andas, är gravid, har fått anfallet i vatten eller om det är första gången.',
    ],
    calls: [R112],
    source: '1177 – Epilepsi',
  },
  {
    emoji: '🍬',
    title: 'Lågt blodsocker (insulinkänning)',
    steps: [
      'Tecken: darrighet, svettning, hjärtklappning, hunger, blekhet, irritation eller förvirring. Gäller oftast personer med diabetes.',
      'Är personen vaken och kan svälja: ge druvsocker, saft eller något annat sött direkt.',
      'Utgå från att det är lågt blodsocker om du inte kan mäta. Det är inte farligt att ge socker även om blodsockret skulle vara högt.',
      'Är personen medvetslös: ge ingenting i munnen. Ring 112 och lägg personen i stabilt sidoläge.',
      'Har personen glukagon (spruta eller nässpray) och du vet hur den används, ge den.',
      'När personen mår bättre: ge något att äta, till exempel en smörgås.',
    ],
    calls: [R112],
    source: '1177 – Insulinkänning vid diabetes',
  },
  {
    emoji: '🫁',
    title: 'Luftvägsstopp – något har fastnat i halsen',
    urgent: true,
    steps: [
      'Kan personen hosta, prata eller andas: uppmana hen att hosta kraftigt. Gör inget annat än att stanna kvar.',
      'Kan personen inte hosta, prata eller andas: ring 112 och börja direkt med ryggslag och buktryck – för spädbarn ryggslag och brösttryck.',
      'Steg för steg för vuxna, barn och spädbarn finns i HLR-delen av appen.',
    ],
    calls: [R112],
    openCpr: true,
    source: 'HLR-rådet',
  },
];

export type Quiz = { situation: string; options: { text: string; best: boolean; why: string }[] };

export const QUIZ: Quiz[] = [
  {
    situation: 'En kompis skriver sent på kvällen: "Jag orkar inte mer. Det vore bättre om jag inte fanns."',
    options: [
      { text: 'Svara att hen inte ska tänka så och att allt ordnar sig.', best: false, why: 'Det är välmenat, men kan få personen att känna sig avfärdad. Ta det på allvar.' },
      { text: 'Fråga rakt ut om hen tänker på att ta sitt liv, och ring eller åk dit.', best: true, why: 'Rätt. Fråga direkt, håll kontakten och ring 112 om det är akut fara. Ni kan också ringa Självmordslinjen 90101 tillsammans.' },
      { text: 'Vänta till i morgon och se om det känns bättre då.', best: false, why: 'Vänta inte. Uttalanden om att inte vilja leva ska alltid tas på allvar direkt.' },
    ],
  },
  {
    situation: 'En kollega andas snabbt, säger att hjärtat rusar och att hen tror att hen ska dö. Det har hänt förut.',
    options: [
      { text: 'Säg bestämt: "Lugna ner dig nu!"', best: false, why: 'Det brukar inte hjälpa – det kan öka känslan av att inte ha kontroll.' },
      { text: 'Tala lugnt, andas långsamt tillsammans och hjälp hen att landa i rummet.', best: true, why: 'Bra. Ditt lugn smittar av sig. Vid bröstsmärta, första gången eller om du är osäker – ring 112 eller 1177.' },
      { text: 'Lämna hen ifred så att hen får lugna sig själv.', best: false, why: 'Det kan kännas skrämmande att vara ensam. Stanna kvar om personen vill.' },
    ],
  },
  {
    situation: 'På en fest ligger en vän på golvet. Hen går inte att väcka, men andas normalt.',
    options: [
      { text: 'Låt hen sova ruset av sig.', best: false, why: 'Farligt. Personen kan kräkas och få det i luftvägarna, eller sluta andas.' },
      { text: 'Lägg hen i stabilt sidoläge, ring 112 och stanna kvar.', best: true, why: 'Rätt. Stabilt sidoläge håller luftvägarna fria. Håll koll på andningen tills hjälp kommer.' },
      { text: 'Ge hen kaffe och försök få hen att gå.', best: false, why: 'Kaffe hjälper inte, och en person som inte är vaken ska inte få något i munnen.' },
    ],
  },
  {
    situation: 'Du upptäcker att din syster har skadat sig själv i armen. Såret blöder lite.',
    options: [
      { text: 'Bli arg och kräv att hon lovar att aldrig göra så igen.', best: false, why: 'Ilska och krav ökar ofta skammen och gör det svårare att be om hjälp.' },
      { text: 'Var lugn, hjälp till att tvätta och sätta förband, och prata sedan om att få stöd.', best: true, why: 'Bra. Bemöt utan att döma. Ring 1177 om du är osäker på såret, eller 112 om det blöder mycket.' },
      { text: 'Låtsas att du inte såg något.', best: false, why: 'Det kan kännas lättast, men din syster behöver veta att någon bryr sig.' },
    ],
  },
  {
    situation: 'En person faller ihop på bussen. Hen andas inte normalt.',
    options: [
      { text: 'Ring 112 och starta HLR – tryck hårt och snabbt mitt på bröstet.', best: true, why: 'Rätt. Varje minut räknas. Larmoperatören hjälper dig, och använd hjärtstartare om det finns en.' },
      { text: 'Vänta på att någon annan ska göra något.', best: false, why: 'Alla tror ofta att någon annan agerar. Ta initiativet – du kan inte göra fel genom att försöka.' },
      { text: 'Lägg personen i stabilt sidoläge och vänta.', best: false, why: 'Stabilt sidoläge är för den som andas normalt. Andas personen inte normalt behövs HLR.' },
    ],
  },
];

export type Checklist = { id: string; title: string; items: string[]; persist?: boolean };

export const CHECKLISTS: Checklist[] = [
  {
    id: 'prepare',
    title: 'Var förberedd',
    persist: true,
    items: [
      'Spara 112, 1177 och Självmordslinjen 90101 i telefonen',
      'Fyll i min säkerhetsplan i appen',
      'Lär mig stabilt sidoläge',
      'Gå en kurs i HLR och första hjälpen',
      'Veta var närmaste hjärtstartare finns',
      'Ha ett förbandskit hemma',
    ],
  },
  {
    id: 'mental',
    title: 'När någon mår psykiskt dåligt',
    items: [
      'Är personen i akut fara? Då ringer jag 112',
      'Jag har frågat hur hen mår',
      'Jag har lyssnat utan att döma',
      'Jag har frågat rakt ut om självmordstankar',
      'Vi har pratat om var hen kan få hjälp',
      'Jag vet vem jag själv kan prata med efteråt',
    ],
  },
  {
    id: 'unconscious',
    title: 'Om någon inte är vaken',
    items: [
      'Se till att platsen är säker',
      'Ring 112 och sätt på högtalaren',
      'Kontrollera andningen i högst tio sekunder',
      'Andas normalt → stabilt sidoläge',
      'Andas inte normalt → HLR och hjärtstartare',
      'Stanna kvar tills hjälp kommer',
    ],
  },
];

export const FIRST_AID_VIDEOS = [
  { title: 'HLR-rådet', source: 'Svenska rådet för hjärt-lungräddning', text: 'Filmer och information om HLR för vuxna och barn.', url: 'https://www.hlr.nu' },
  { title: 'Röda Korset', source: 'Första hjälpen', text: 'Guider och kurser i första hjälpen.', url: 'https://www.rodakorset.se' },
  { title: '1177', source: 'Sveriges vårdguide', text: 'Råd om olycksfall, förgiftning och akut vård.', url: 'https://www.1177.se' },
  { title: 'Mind', source: 'Psykisk hälsa', text: 'Information om hur du kan stötta någon som mår dåligt.', url: 'https://mind.se' },
];
