// HLR-information baserad på allmänna riktlinjer. Kontrollera mot HLR-rådets aktuella
// riktlinjer (hlr.nu) och låt någon med medicinsk kunskap granska innan lansering.

export const CPR_BPM = 110; // mitt i intervallet 100–120 tryck per minut
export const CPR_MIN_BPM = 100;
export const CPR_MAX_BPM = 120;

export type CprGuide = { emoji: string; title: string; steps: string[]; note?: string };

export const CPR_GUIDES: CprGuide[] = [
  {
    emoji: '🧑',
    title: 'HLR på vuxen',
    steps: [
      'Se till att platsen är säker för dig och personen.',
      'Kontrollera om personen är vaken: ruska försiktigt i axlarna och fråga högt "Hur är det?"',
      'Ring 112 och sätt telefonen på högtalare. Be någon hämta en hjärtstartare.',
      'Öppna luftvägen: lyft hakan och luta huvudet bakåt. Kontrollera andningen – titta, lyssna och känn i högst tio sekunder.',
      'Andas personen inte normalt? Lägg händerna mitt på bröstet och tryck 30 gånger, 5–6 cm djupt, i takten 100–120 per minut. Släpp upp helt mellan varje tryck.',
      'Ge 2 inblåsningar om du har lärt dig. Fortsätt sedan med 30 tryck och 2 inblåsningar. Kan eller vill du inte blåsa in – fortsätt med bara tryck.',
      'Använd hjärtstartaren så snart den finns – en elektrod under höger nyckelben, den andra strax under vänster armhåla. Fortsätt tills ambulansen tar över eller personen börjar andas normalt.',
    ],
  },
  {
    emoji: '🧒',
    title: 'HLR på barn (0–18 år)',
    steps: [
      'Se till att platsen är säker. Ruska försiktigt i axlarna och fråga "Hallå, är du vaken?"',
      'Vaknar barnet inte: ring 112 direkt och sätt telefonen på högtalare. Har du ingen telefon nära – gör HLR i en minut först och ring sedan.',
      'Öppna luftvägen: en hand på pannan och ett eller två fingrar under hakspetsen. Lyft hakan. På spädbarn (under 1 år) ska huvudet inte böjas bakåt – det stänger luftvägen.',
      'Andas barnet inte normalt, eller är du osäker: ge 5 inblåsningar direkt. Spädbarn: täck både näsa och mun med din mun. Äldre barn: knip om näsan. Blås lugnt tills bröstkorgen höjer sig, cirka 1 sekund per inblåsning.',
      'Fortsätt med 15 tryck och 2 inblåsningar (15:2). Tryck på nedre halvan av bröstbenet, ungefär en tredjedel av bröstkorgens höjd (4–6 cm beroende på ålder), 100–120 tryck per minut.',
      'Spädbarn: omslut bröstkorgen med händerna och tryck med båda tummarna. Större barn: tryck med handloven, med rak arm.',
      'Be någon hämta en hjärtstartare och använd den så snart den finns. Fortsätt 15:2 tills ambulansen tar över eller barnet vaknar och andas normalt.',
    ],
    note: 'Barn-HLR skiljer sig från vuxen-HLR. HLR-rådet rekommenderar att alla går en kurs i barn- och vuxen-HLR och repeterar varje år.',
  },
  {
    emoji: '⚡',
    title: 'Hjärtstartare',
    steps: [
      'Slå på hjärtstartaren och följ rösten – den talar om exakt vad du ska göra.',
      'Blotta bröstkorgen och sätt elektroderna enligt bilden på dem.',
      'Se till att ingen rör personen medan hjärtstartaren analyserar och om den ger en stöt.',
      'Fortsätt HLR direkt efter stöten, eller om ingen stöt rekommenderas.',
      'Var hjärtstartare finns kan du se i Sveriges hjärtstartarregister.',
    ],
  },
  {
    emoji: '🫁',
    title: 'Luftvägsstopp',
    steps: [
      'Kan personen hosta, prata eller andas? Uppmana hen att fortsätta hosta.',
      'Kan hen inte hosta, prata eller andas: ge upp till 5 kraftiga ryggslag med handloven mellan skulderbladen.',
      'Vuxna och barn över 1 år – hjälper inte ryggslagen: ställ dig bakom, lägg en knuten hand ovanför naveln och ge upp till 5 snabba buktryck inåt och uppåt.',
      'Spädbarn under 1 år – ge inte buktryck. Växla i stället mellan 5 ryggslag och 5 brösttryck med tummarna på nedre halvan av bröstbenet.',
      'Växla tills föremålet lossnar. Ring 112.',
      'Blir personen medvetslös: lägg ner hen, ring 112 och starta HLR (barn-HLR på barn).',
    ],
    note: 'Gravida och kraftigt överviktiga: buktrycket ges ovanför magen. HLR-rådet avråder från så kallade luftvägsrensare – använd ryggslag och buktryck.',
  },
];

// ---- Hitta hjärtstartare ----------------------------------------------------------
export const AED_REGISTRY_URL = 'https://www.hjartstartarregistret.se';
export const AED_MAP_QUERY = 'hjärtstartare';

/** Det viktigaste när någon har fått hjärtstopp – visas överst. */
export const AED_URGENT = [
  'Ring 112 först. Larmoperatören kan ofta tala om var närmaste hjärtstartare finns.',
  'Lämna inte personen. Starta HLR och be någon annan hämta hjärtstartaren.',
  'Är ni flera: en ringer, en gör HLR och en hämtar hjärtstartaren.',
];

export const AED_TIPS = [
  { emoji: '🟩', title: 'Så känner du igen den', text: 'Leta efter en grön skylt med ett vitt hjärta och en blixt. Hjärtstartaren sitter ofta i ett skåp på väggen.' },
  { emoji: '📍', title: 'Här brukar de finnas', text: 'I köpcentrum, på stationer och flygplatser, i idrottshallar, simhallar, skolor och på större arbetsplatser.' },
  { emoji: '🕒', title: 'Kolla öppettiderna', text: 'En del hjärtstartare sitter inomhus och går bara att nå när lokalen är öppen. Registret visar ofta när den är tillgänglig.' },
  { emoji: '🗺️', title: 'Ta reda på det i förväg', text: 'Ta reda på var närmaste hjärtstartare finns hemma, på jobbet och i skolan innan något händer. Då vinner du tid om det blir skarpt läge.' },
];

export const CPR_LINKS = [
  { title: 'HLR-rådet', source: 'Svenska rådet för hjärt-lungräddning', text: 'Filmer, riktlinjer och kurser i HLR för vuxna och barn.', url: 'https://www.hlr.nu' },
  { title: 'Hjärtstartarregistret', source: 'Sveriges hjärtstartarregister', text: 'Se var närmaste hjärtstartare finns.', url: 'https://www.hjartstartarregistret.se' },
  { title: 'Röda Korset', source: 'Första hjälpen', text: 'Kurser i första hjälpen och HLR.', url: 'https://www.rodakorset.se' },
  { title: '1177', source: 'Sveriges vårdguide', text: 'Råd om akuta situationer och var du söker vård.', url: 'https://www.1177.se' },
];

export type CprQuestion = { q: string; options: string[]; answer: number };

export const CPR_QUIZ: CprQuestion[] = [
  { q: 'Någon faller ihop framför dig. Vad gör du först?', options: ['Börjar trycka på bröstet direkt', 'Ser till att platsen är säker och kontrollerar om personen är vaken', 'Letar efter personens telefon'], answer: 1 },
  { q: 'Hur länge ska du kontrollera andningen?', options: ['Högst 10 sekunder', 'Minst 30 sekunder', 'En minut'], answer: 0 },
  { q: 'Var placerar du händerna vid bröstkompressioner?', options: ['Över magen', 'Mitt på bröstet', 'Över vänster bröst'], answer: 1 },
  { q: 'Hur djupt trycker du på en vuxen?', options: ['1–2 cm', '5–6 cm', '10 cm'], answer: 1 },
  { q: 'I vilken takt trycker du?', options: ['60–80 per minut', '100–120 per minut', '150–180 per minut'], answer: 1 },
  { q: 'Hur många tryck och inblåsningar ger du till en vuxen?', options: ['15 tryck och 2 inblåsningar', '30 tryck och 2 inblåsningar', '5 tryck och 1 inblåsning'], answer: 1 },
  { q: 'Vad gör du om du inte kan eller vill ge inblåsningar?', options: ['Ger bara bröstkompressioner utan avbrott', 'Väntar på ambulansen', 'Gör ingenting'], answer: 0 },
  { q: 'När ska hjärtstartaren användas?', options: ['Först när ambulansen kommer', 'Så snart den finns på plats', 'Efter 20 minuters HLR'], answer: 1 },
  { q: 'Vad gäller när hjärtstartaren analyserar eller ger stöt?', options: ['Fortsätt trycka', 'Ingen får röra personen', 'Ge inblåsningar'], answer: 1 },
  { q: 'Personen är medvetslös men andas normalt. Vad gör du?', options: ['Startar HLR', 'Lägger hen i stabilt sidoläge och håller koll på andningen', 'Ger något att dricka'], answer: 1 },
  { q: 'Hur börjar HLR på ett barn som inte andas normalt?', options: ['Med 5 inblåsningar', 'Med 100 tryck', 'Med stabilt sidoläge'], answer: 0 },
  { q: 'Vilket förhållande mellan tryck och inblåsningar gäller vid barn-HLR?', options: ['30:2', '15:2', '5:1'], answer: 1 },
  { q: 'En vuxen har något i halsen och kan inte hosta eller prata. Vad gör du?', options: ['Ger vatten', 'Växlar mellan 5 ryggslag och 5 buktryck', 'Väntar tills det går över'], answer: 1 },
  { q: 'Ett spädbarn (under 1 år) har luftvägsstopp. Vad gäller?', options: ['Buktryck som på vuxna', 'Ryggslag och brösttryck med tummarna', 'Bara vänta'], answer: 1 },
];

export const PASS_RATIO = 0.8;

/** Räknar ut takt (slag per minut) från tidpunkter för tryck. */
export function bpmFromTaps(times: number[]): number | null {
  if (times.length < 4) return null;
  const recent = times.slice(-9);
  const intervals = recent.slice(1).map((t, i) => t - recent[i]);
  const avg = intervals.reduce((s, x) => s + x, 0) / intervals.length;
  return avg > 0 ? Math.round(60000 / avg) : null;
}

export function tempoFeedback(bpm: number | null) {
  if (bpm === null) return 'Fortsätt trycka i jämn takt …';
  if (bpm < CPR_MIN_BPM) return `${bpm} per minut – tryck lite snabbare`;
  if (bpm > CPR_MAX_BPM) return `${bpm} per minut – tryck lite långsammare`;
  return `${bpm} per minut – perfekt takt!`;
}
