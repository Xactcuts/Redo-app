// Väder och natur – storm, översvämning, skogsbrand, värmebölja och snöoväder.
//
// Underlag (kontrollerat 2026-12-02):
// - Krisinformation.se, "Extremväder och naturolyckor" och "Lättläst: Stormar och oväder": se över
//   hemberedskapen (strömavbrott kan vara i flera dagar), fäst lösa föremål, stanna inomhus och undvik
//   bilkörning under stormen, vänta tills vinden lagt sig och håll dig borta från nedfallna elledningar och skog.
// - Krisinformation.se, "Grass and forest fires" och "Lättläst: Brand i gräs och skog", samt MCF,
//   "Förebygga skogs- och vegetationsbrand": stäng fönster, dörrar och takluckor, ta bort brännbart runt
//   huset, väta marken, förbered utrymning, eldningsförbud – kontakta kommunen eller länsstyrelsen.
// - Krisinformation.se, "SOS Alarm: Viktigt meddelande om brandrök", och MCF, "Utomhusvarning": gå inomhus,
//   stäng dörrar, fönster och ventilation – stäng av köksfläkt och badrumsfläkt.
// - Folkhälsomyndigheten, "Råd vid värmeböljor" och "Ta hand om dig själv och andra vid värmebölja":
//   stäng fönster mot solen, vädra kväll och natt, drick innan du blir törstig, titta till äldre och sjuka,
//   ta inte febernedsättande vid värmeslag, kontakta 1177 om du mår dåligt.
// - SMHI, "Varningar och meddelanden": gula, orangea och röda varningar. Brandrisk är ett meddelande, och
//   eldningsförbud beslutas av kommunen eller länsstyrelsen.
// - Översvämning och snöoväder: Krisinformation.se och MCF:s faktablad för fastighetsägare. Råden om el i
//   vattenfyllda källare och att inte köra genom vatten är allmän säkerhetskunskap.
// GRANSKA: räddningstjänsten – särskilt råden om översvämning och skogsbrand.

export type Phase = 'before' | 'during' | 'after';
export const PHASE_LABEL: Record<Phase, string> = { before: 'Före', during: 'Under', after: 'Efter' };

export type Hazard = {
  id: string;
  emoji: string;
  title: string;
  intro: string;
  before: string[];
  during: string[];
  after: string[];
  /** Länk till en guide i Första hjälpen → Kroppen. */
  firstAid?: string;
};

export const HAZARDS: Hazard[] = [
  {
    id: 'storm',
    emoji: '🌪️',
    title: 'Storm',
    intro: 'En storm kan fälla träd över vägar och elledningar. Strömavbrott kan vara i flera dagar.',
    before: [
      'Följ SMHI:s varningar och lyssna på P4.',
      'Fäst eller ta in lösa saker utomhus: utemöbler, studsmattor, soptunnor.',
      'Se över hemberedskapen – vatten, mat, värme, ficklampa och radio för flera dagar utan el.',
      'Ladda mobil och powerbanks.',
    ],
    during: [
      'Stanna inomhus och håll dig borta från fönster.',
      'Undvik att köra bil och att vistas i skogen – träd och grenar kan falla.',
      'Ring 112 bara vid fara för liv. Ring 113 13 för information.',
    ],
    after: [
      'Vänta tills vinden har lagt sig innan du går ut.',
      'Håll dig borta från nedfallna elledningar – de kan vara strömförande. Ring elbolaget.',
      'Gå inte in i stormfälld skog. Träd kan stå i spänn och slå upp när de kapas.',
      'Titta till grannar som kan behöva hjälp.',
    ],
  },
  {
    id: 'flood',
    emoji: '🌊',
    title: 'Översvämning',
    intro: 'Kraftigt regn eller höga flöden kan fylla källare, vägar och tunnlar på kort tid.',
    before: [
      'Följ SMHI:s varningar för höga flöden och mycket regn.',
      'Flytta upp värdesaker och viktiga papper från källaren och golvet.',
      'Rensa brunnar och hängrännor så att vattnet kan rinna undan.',
      'Ta reda på om ditt hus ligger i ett område som kan översvämmas – kommunen vet.',
    ],
    during: [
      'Gå inte ner i en vattenfylld källare – vattnet kan vara strömförande. Slå av strömmen bara om du kan göra det torrskodd.',
      'Kör eller gå aldrig genom strömmande vatten. Även grunt vatten kan svepa med sig en person eller en bil.',
      'Undvik tunnlar och underfarter.',
      'Följ myndigheternas uppmaningar – även om att lämna hemmet.',
    ],
    after: [
      'Fotografera skadorna innan du börjar städa, och kontakta försäkringsbolaget.',
      'Översvämningsvatten kan innehålla avlopp. Använd handskar och tvätta händerna.',
      'Låt en elektriker kontrollera elen innan du slår på den igen.',
      'Lyssna på kommunen om dricksvattnet behöver kokas.',
    ],
  },
  {
    id: 'fire',
    emoji: '🔥',
    title: 'Skogsbrand',
    intro: 'När det är torrt sprids bränder fort. Gräs- och skogsbränder orsakas oftast av människor.',
    before: [
      'Ta reda på om det är eldningsförbud – fråga kommunen eller länsstyrelsen om du är osäker.',
      'Grilla bara på anvisade platser när det är torrt, och ha vatten nära.',
      'Håll rent runt huset från torrt gräs, ved och annat som kan brinna.',
    ],
    during: [
      'Ser du en brand: ring 112.',
      'Närmar sig branden: stäng fönster, dörrar och takluckor och ta bort brännbara saker runt huset.',
      'Väta marken runt huset om du kan – det kräver mindre vatten än att släcka.',
      'Var beredd att utrymma. Lyssna på P4 och följ räddningstjänstens besked.',
      'Vid brandrök: gå inomhus, stäng dörrar, fönster och ventilation. Stäng av köksfläkt och badrumsfläkt.',
    ],
    after: [
      'Gå inte in i ett brandområde förrän räddningstjänsten säger att det är säkert – marken kan glöda länge.',
      'Vädra ordentligt när röken har dragit förbi.',
    ],
  },
  {
    id: 'heat',
    emoji: '☀️',
    title: 'Värmebölja',
    intro: 'Långvarig värme är farligt, särskilt för äldre, kroniskt sjuka, små barn och gravida.',
    before: [
      'Följ SMHI:s varningar för höga temperaturer.',
      'Ta reda på vilket rum i bostaden som är svalast.',
      'Fråga vården om dina mediciner påverkar hur du tål värme.',
    ],
    during: [
      'Stäng fönster och dörrar där solen ligger på, dra för gardiner och persienner. Vädra på kvällen, natten och tidigt på morgonen.',
      'Drick innan du blir törstig. Undvik mycket alkohol och söta drycker.',
      'Undvik ansträngning mitt på dagen. Sök skugga och svalka.',
      'Titta till vänner, grannar och anhöriga som är äldre eller sjuka.',
      'Lämna aldrig barn eller djur i en bil.',
      'Mår du dåligt av värmen: ring 1177. Vid tecken på värmeslag – förvirring, hög feber, medvetslöshet – ring 112.',
    ],
    after: [
      'Fortsätt dricka och vila – kroppen behöver tid att återhämta sig.',
      'Hör av dig till dem du tittade till.',
    ],
    firstAid: 'Värmeslag',
  },
  {
    id: 'snow',
    emoji: '❄️',
    title: 'Snöoväder',
    intro: 'Snöoväder kan stänga vägar, stoppa tåg och ge strömavbrott.',
    before: [
      'Följ SMHI:s varningar för snö och vind.',
      'Undvik onödiga resor. Måste du åka: packa bilen för att kunna bli stående länge.',
      'Se över hemberedskapen – värme, mat och vatten om strömmen går.',
    ],
    during: [
      'Stanna inne om du kan.',
      'Fastnar du med bilen: stanna i bilen, håll avgasröret fritt från snö och kör motorn bara korta stunder.',
      'Skotta bort snö från tak bara om det är säkert – annars, ring en firma.',
    ],
    after: [
      'Se upp för snö och istappar som kan rasa från tak.',
      'Skotta fritt runt brandposter, ventiler och avgasrör.',
      'Titta till grannar som kan behöva hjälp med skottning eller handling.',
    ],
  },
];

export const HAZARD_LINKS = [
  { title: 'Aktuella vädervarningar', source: 'SMHI', url: 'https://www.smhi.se/vader/prognoser-och-varningar/varningar-och-meddelanden' },
  { title: 'Extremväder och naturolyckor', source: 'Krisinformation.se', url: 'https://www.krisinformation.se/din-beredskap/rad-vid-kriser/extremvader-och-naturolyckor/' },
  { title: 'Råd vid värmeböljor', source: 'Folkhälsomyndigheten', url: 'https://www.folkhalsomyndigheten.se/vara-amnesomraden/beredskap-vid-halsokriser/rad-vid-varmeboljor/' },
];
