// Väder och natur – storm, översvämning, skogsbrand, värmebölja, snöoväder och fästingar (modul 51).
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
//
// Fästingar och TBE (REDO_PLAN.md modul 51, kontrollerat 2026-12-13):
// - K1: 1177, "Fästingbett" (uppdaterad 2026-09-02): säsongen mars–november, aktiva vid ca fem grader, täckande
//   och mörka/ljusa kläder, leta på kroppen (barn: hårbotten, bakom öronen), husdjur, ta bort så snart som möjligt
//   med pincett eller fästingborttagare, nära huden och långsamt rakt ut, smörj eller badda inget, en del kvar kan
//   lämnas, tvätta med tvål och vatten. Rodnad 1–4 veckor efter bettet: vårdcentral. Feber, huvudvärk, ökad trötthet
//   eller ont i muskler och leder: vårdcentral eller jouröppen mottagning. 1177 för råd. 112 vid huvudvärk med stel
//   nacke och mycket sjuk, eller förlamning. Inget vaccin mot borrelia, men mot TBE.
// - K2: 1177, "Borrelia" (uppdaterad 2026-03-09): inget vaccin mot borrelia, samma 112-kriterier som K1.
// - K3: 1177, "TBE – fästingburen hjärninflammation" (uppdaterad 2026-05-07): vaccin på vaccinationsmottagningar,
//   vissa vårdcentraler och vissa apotek, 1177 för råd.
// - K4: Folkhälsomyndigheten, "Vaccination mot TBE" (uppdaterad 2026-09-22): rekommendation för vuxna och barn från
//   3 år i riskområde 1 (måttlig eller hög förekomst), nedsatt immunförsvar i eller nära riskområde 1 eller 2, inte
//   ett nationellt program – betalas som regel själv, ibland betalar regionen en del.
// - K5: Folkhälsomyndigheten, "Riskområden för TBE" (uppdaterad 2026-05-05): kommunerna listade per län.
// - K6: Folkhälsomyndigheten, "Nya rekommendationer om vaccination mot TBE" (publicerad 2026-05-05).
// - K7: 1177, "Vaccination mot TBE" (uppdaterad 2026-06-02): "Vaccinera dig i god tid innan fästingsäsongen",
//   de flesta under 50 får tre doser första året och de flesta över 50 (och med nedsatt immunförsvar) fyra,
//   därefter påfyllnadsdoser. Sidan anger inte hur lång tid före säsongen.
// Med flit inte med: hur en borreliarodnad ser ut, symtomfaserna vid TBE och råd om graviditet (liknar diagnos).
// GRANSKA: läkare – alla texter i händelsen 'tick' (RELEASE_CHECKLIST.md, Granskare utanför).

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
  /** Egna etiketter på flikarna. Utan dem gäller PHASE_LABEL (Före, Under och Efter). */
  phaseLabels?: Record<Phase, string>;
  /** Läs mer-länkar som bara gäller den här händelsen. Visas före de gemensamma länkarna. */
  links?: HazardLink[];
  /** Visa knappen Ring 1177 (frågar först). */
  call1177?: boolean;
};

export type HazardLink = { title: string; source: string; url: string };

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
  {
    id: 'tick',
    emoji: '🌿',
    title: 'Fästingar och TBE',
    intro: 'Fästingar kan sprida borrelia och TBE. De flesta som blir bitna behöver inte söka vård.', // K1
    phaseLabels: { before: 'Skydda dig', during: 'Ta bort', after: 'Håll koll' },
    before: [
      'Fästingsäsongen brukar räknas från mars till november. Fästingarna blir aktiva när det är ungefär fem grader varmt.', // K1, K7
      'Ha täckande kläder: långärmad tröja, långbyxor, strumpor och helst stövlar eller höga skor.', // K1
      'Mörka kläder drar till sig färre fästingar, men på ljusa kläder syns de lättare.', // K1
      'Leta efter fästingar på kroppen, gärna varje kväll. Barn får ofta fästingar på övre delen av kroppen – titta i hårbotten och bakom öronen. Titta också på husdjuren.', // K1
      'Det finns vaccin mot TBE, men inte mot borrelia.', // K1, K2
      'Folkhälsomyndigheten rekommenderar vaccin mot TBE till vuxna och barn från 3 år som kan bli fästingbitna i riskområde 1, där förekomsten av TBE är måttlig eller hög.', // K4
      'Har du nedsatt immunförsvar gäller rekommendationen också om du bor i eller regelbundet vistas i riskområde 1 eller 2, eller i en kommun som gränsar till något av dem.', // K4
      'Vilka kommuner som är riskområden står per län hos Folkhälsomyndigheten – se länken nedan.', // K5
      'Vaccinera dig i god tid innan fästingsäsongen. De flesta under 50 år får tre doser det första året, och de flesta som har fyllt 50 eller har nedsatt immunförsvar får fyra. Sedan behövs påfyllnadsdoser.', // K7
      'Du kan vaccinera dig på en vaccinationsmottagning och på vissa vårdcentraler och apotek.', // K3
      'Vaccinet ingår inte i något nationellt program och betalas oftast av dig själv. Ibland betalar regionen en del.', // K4
    ],
    during: [
      'Ta bort fästingen så snart som möjligt.', // K1
      'Använd en pincett eller en fästingborttagare. Fästingborttagare finns på apotek och i vissa butiker.', // K1
      'Ta tag så nära huden som möjligt och dra långsamt rakt ut.', // K1
      'Smörj eller badda inte något på fästingen innan du tar bort den.', // K1
      'Blir en del av fästingen kvar kan du låta den vara.', // K1
      'Tvätta bettstället med tvål och vatten.', // K1
    ],
    after: [
      'Titta på huden kring bettet under några veckor.', // K1
      'Får du en rodnad en till fyra veckor efter bettet, eller en rodnad som växer: kontakta vårdcentralen.', // K1
      'Får du feber, huvudvärk och känner ökad trötthet, eller får du ont i muskler och leder en tid efter bettet: kontakta vårdcentralen eller en jouröppen mottagning så snart det går.', // K1
      'Är du orolig eller osäker: ring 1177 för sjukvårdsrådgivning.', // K1–K3
      'Ring 112 om du får huvudvärk och stel nacke och känner dig väldigt sjuk, eller om du blir förlamad i ansiktet eller i någon annan del av kroppen.', // K1, K2
    ],
    call1177: true,
    links: [
      { title: 'Fästingbett', source: '1177', url: 'https://www.1177.se/olyckor--skador/bett-stick-och-vaxter/fastingbett/' },
      { title: 'Vaccination mot TBE', source: '1177', url: 'https://www.1177.se/undersokning-behandling/vaccinationer/vaccination-mot-tbe/' },
      { title: 'TBE – fästingburen hjärninflammation', source: '1177', url: 'https://www.1177.se/sjukdomar--besvar/hjarna-och-nerver/infektioner-i-hjarna-och-nerver/tbe---fastingburen-hjarninflammation/' },
      { title: 'Borrelia', source: '1177', url: 'https://www.1177.se/sjukdomar--besvar/hud-har-och-naglar/infektioner-pa-huden/borrelia/' },
      { title: 'Riskområden för TBE', source: 'Folkhälsomyndigheten', url: 'https://www.folkhalsomyndigheten.se/vara-amnesomraden/vaccinationer/vaccinationer-a-o/vaccination-mot-tbe/riskomraden-for-tbe/' },
    ],
  },
];

export const HAZARD_LINKS: HazardLink[] = [
  { title: 'Aktuella vädervarningar', source: 'SMHI', url: 'https://www.smhi.se/vader/prognoser-och-varningar/varningar-och-meddelanden' },
  { title: 'Extremväder och naturolyckor', source: 'Krisinformation.se', url: 'https://www.krisinformation.se/din-beredskap/rad-vid-kriser/extremvader-och-naturolyckor/' },
  { title: 'Råd vid värmeböljor', source: 'Folkhälsomyndigheten', url: 'https://www.folkhalsomyndigheten.se/vara-amnesomraden/beredskap-vid-halsokriser/rad-vid-varmeboljor/' },
];
