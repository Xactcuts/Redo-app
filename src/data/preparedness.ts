// Hemberedskap och långvarig kris i Sverige.
//
// Underlag (kontrollerat 2026-11-29):
// - Krisinformation.se, "Hemberedskap" (uppdaterad 19 november 2026) – listorna nedan följer den sidan.
// - Myndigheten för civilt försvar (MCF, tidigare MSB): "Hemberedskap – preppa för en vecka",
//   "Bra att veta om skyddsrum", "Om du behöver utrymma", "Totalförsvaret", "SE-Alert" och
//   broschyren "Om krisen eller kriget kommer".
// - Krisinformation.se, "Så låter de olika varningssignalerna" (uppdaterad 25 september 2026).
// - Livsmedelsverket (mat och vatten), Socialstyrelsen (medicin för en månad), Riksbanken (kontanter).
// - Jordbruksverket, "Krisberedskap för dig som har djur" (kontrollerat 2026-12-02): husdjurskategorin.
// Rekommendationerna ändras – kontrollera mot källorna minst en gång om året.

export const PREP_DAYS = 7;
export const WATER_MIN_L = 3; // liter per person och dygn
export const WATER_MAX_L = 5;
export const CASH_PER_ADULT = 1000; // kronor, Riksbanken

import { allItemIds, prepItems as items, type PrepCategory } from './checklist';

export const CATEGORIES: PrepCategory[] = [
  {
    id: 'water',
    emoji: '💧',
    title: 'Vatten',
    why: 'Räkna med minst 3–5 liter per person och dygn. Husdjur behöver också vatten.',
    items: items('water', [
      'Dricksvatten i dunkar eller flaskor för en vecka',
      'Tom vattendunk för att hämta vatten vid ett hämtställe',
      'PET-flaskor med vatten i frysen (fyll inte helt – de kan spricka)',
    ]),
    tips: [
      'Använd väl rengjorda flaskor och fyll med kranvatten. Förvara mörkt och svalt.',
      'Titta, lukta och smaka på vattnet en eller ett par gånger om året. Byt vid behov – det gamla kan du vattna med.',
      'Koka vatten som kan vara förorenat, tills det bubblar kraftigt med stora bubblor.',
    ],
  },
  {
    id: 'food',
    emoji: '🥫',
    title: 'Mat',
    why: 'Välj mat som ger energi, går snabbt att laga, kräver lite vatten, kan ätas utan tillagning och tål rumstemperatur.',
    items: items('food', [
      'Torrvaror: gryn, flingor, pasta, ris, couscous, pulvermos, pulvermjölk, tortilla, hårt bröd, kex',
      'Salt och kryddor',
      'Konserver: tomater, grönsaker, frukt, färdiga rätter',
      'Proteinrikt: torkat eller konserverat kött och fisk, kikärter, bönor, linser, ost på tub',
      'Fettrikt: matolja, pesto, soltorkade tomater i olja, jordnötssmör, nötter och frön',
      'Snabb energi: fruktkräm, sylt, choklad, honung, proteinbars, torkad frukt',
      'Drycker: kaffe, te, chokladpulver, blåbärs- och nyponsoppa, UHT-drycker',
      'Mat till barn: välling, ersättning, gröt, barnmatsburkar',
    ]),
    tips: ['Ha mat du brukar äta, och ät och fyll på efter hand så att inget blir för gammalt.'],
  },
  {
    id: 'cook',
    emoji: '🔥',
    title: 'Laga mat utan el',
    why: 'Utan el fungerar varken spis eller ugn.',
    items: items('cook', ['Campingkök eller grill', 'Bränsle till köket eller grillen', 'Tändstickor']),
    tips: ['Använd campingkök och grill utomhus eller med god ventilation – aldrig i ett stängt rum.'],
  },
  {
    id: 'heat',
    emoji: '🧣',
    title: 'Värme',
    why: 'Bostaden blir snabbt kall vid strömavbrott på vintern.',
    items: items('heat', [
      'Ullplagg och varma, oömma ytterkläder',
      'Mössor, vantar och halsdukar',
      'Filtar, liggunderlag och sovsäckar',
      'Stearinljus och värmeljus',
      'Tändstickor och braständare',
      'Alternativ värmekälla, till exempel gasolvärmare eller fotogendrivet element',
    ]),
    tips: [
      'Täta golv, dörrar och fönster. Klä dig lager på lager.',
      'Samlas i ett rum, häng filtar för fönstren och täck golvet med mattor.',
      'Släck levande ljus när du lämnar rummet, och ha fungerande brandvarnare.',
    ],
  },
  {
    id: 'comms',
    emoji: '📻',
    title: 'Kommunikation',
    why: 'Via din lokala P4-kanal får du veta läget, var du kan hämta vatten och om det är evakuering på gång.',
    items: items('comms', [
      'Radio som drivs med batteri, solceller eller vev',
      'Extra batterier',
      'Powerbank till mobiltelefonen',
      'Laddare till telefonen som går att använda i bilen',
      'Papperslista med viktiga telefonnummer',
    ]),
    tips: ['Bilradion fungerar också. Ta reda på vilken frekvens din lokala P4-kanal har.'],
  },
  {
    id: 'hygiene',
    emoji: '🧻',
    title: 'Toalett och hygien',
    why: 'Utan el kan vattnet och avloppet sluta fungera. Gör en plan för toalett och tvätt utan vatten.',
    items: items('hygiene', [
      'Toalettpapper',
      'Våtservetter och handsprit',
      'Blöjor och mensskydd',
      'Plastpåsar eller sopsäckar',
      'Kompostströ eller sågspån',
      'Hink med lock',
    ]),
  },
  {
    id: 'medicine',
    emoji: '💊',
    title: 'Läkemedel och första hjälpen',
    why: 'Socialstyrelsen rekommenderar medicin för en månad om du behandlas med receptbelagda läkemedel under längre tid.',
    items: items('medicine', [
      'Receptbelagda mediciner som räcker en månad',
      'Förbrukningsartiklar från vården för en månad, till exempel stomi- eller blodsockerutrustning',
      'Första hjälpen-utrustning',
      'Hjälpmedel och reserv, till exempel glasögon, linser och hörapparatbatterier',
    ]),
  },
  {
    id: 'pay',
    emoji: '💳',
    title: 'Betalningar',
    why: 'Riksbanken rekommenderar 1 000 kronor i kontanter per vuxen, gärna i olika valörer – det ska räcka till en veckas livsnödvändiga inköp.',
    items: items('pay', [
      'Kontanter: 1 000 kr per vuxen, i olika valörer',
      'Kort från olika kortföretag, till exempel Visa och Mastercard',
      'Konton i mer än en bank',
      'Fysiska betalkort – inte bara mobilen. Kortets chip kan användas vid avbrott',
      'Mer än ett sätt att legitimera dig, till exempel BankID och säkerhetsdosa',
    ]),
  },
  {
    id: 'docs',
    emoji: '🗂️',
    title: 'Viktiga papper och utrustning',
    why: 'Om du måste lämna bostaden behöver du hitta det viktigaste snabbt.',
    items: items('docs', [
      'Id-handlingar på en plats där alla i familjen hittar dem',
      'Viktiga uppgifter på papper: telefonnummer, bankkonton och försäkringar',
      'Ficklampa med extra batterier',
      'Nycklar på en bestämd plats',
      'Karta och kompass',
    ]),
  },
  {
    id: 'pets',
    emoji: '🐾',
    title: 'Husdjur',
    why: 'Husdjur behöver också vatten, mat och värme. De får inte följa med in i skyddsrum.',
    items: items('pets', [
      'Foder som tål rumstemperatur, till exempel torrfoder och konserver',
      'Vatten till djuren',
      'Djurens mediciner',
      'Filtar och transportbur',
      'Första hjälpen-låda för ditt djurslag',
      'Djurens nödvändiga mediciner för en månad',
      'Papper med veterinärens nummer, djurförsäkring och djurets id-nummer',
      'Vaccinationsintyg och sällskapsdjurspass, om djuret har ett',
      'En person som kan ta hand om djuret om du inte kan komma hem',
    ]),
    tips: [
      'Kan det bli aktuellt med skyddsrum: evakuera djuren i förväg om det går, till någon i ett säkrare område. Djur får inte följa med in i skyddsrum, men kan vara i källare, garage eller tunnelbana.',
      'Skriv ut djurens papper och förvara dem i en pärm som familj, vänner och grannar kan hitta (Jordbruksverket).',
      'Skriv in vem som tar hand om djuren i Familjens krisplan.',
    ],
  },
];

export const ALL_ITEM_IDS = allItemIds(CATEGORIES);

/** Hur mycket vatten och kontanter hushållet behöver för en vecka. */
export function weekNeeds(adults: number, children: number) {
  const people = Math.max(0, adults) + Math.max(0, children);
  return {
    people,
    waterMin: people * WATER_MIN_L * PREP_DAYS,
    waterMax: people * WATER_MAX_L * PREP_DAYS,
    cash: Math.max(0, adults) * CASH_PER_ADULT,
  };
}

// ---- Långvarig kris ---------------------------------------------------------------

export type Scenario = { emoji: string; title: string; text: string; do: string[] };

export const LONG_CRISIS_INTRO =
  'Riksdag och regering vill att alla efter förmåga ska klara sina mest grundläggande behov i minst en vecka utan stöd från samhället. Samhällets resurser räcker inte till alla samtidigt – de måste gå till dem som behöver dem mest.';

export const SCENARIOS: Scenario[] = [
  {
    emoji: '⚡',
    title: 'Långvarigt strömavbrott',
    text: 'Utan el slutar mycket att fungera samtidigt: värme, spis, kyl och frys, ofta vatten och avlopp, mobilnät och internet efter en tid, kortbetalningar och bensinpumpar.',
    do: [
      'Ät det som finns i kylen först, sedan frysen, sist torrvaror och konserver.',
      'Spara på mobilens batteri – stäng av det du inte behöver.',
      'Lyssna på P4 för att få veta läget och var det finns hjälp.',
      'Samla hushållet i ett rum för att hålla värmen.',
    ],
  },
  {
    emoji: '🚱',
    title: 'Inget vatten i kranen',
    text: 'Vattnet kan försvinna vid strömavbrott eller om vattnet blir förorenat. Kommunen kan ordna hämtställen.',
    do: [
      'Använd ditt sparade vatten till att dricka och laga mat först.',
      'Koka vatten om kommunen säger att det kan vara förorenat.',
      'Använd hink med påse och kompostströ om toaletten inte går att spola.',
    ],
  },
  {
    emoji: '🛒',
    title: 'Svårt att handla och betala',
    text: 'I kris och krig kan det bli svårare att köpa mat, medicin och drivmedel, och betalsystemen kan ligga nere.',
    do: ['Ha kontanter och flera sätt att betala.', 'Ha mat och medicin hemma så att du inte behöver handla direkt.'],
  },
  {
    emoji: '📰',
    title: 'Svårt att veta vad som är sant',
    text: 'Vilseledande information och rykten används för att skada och påverka oss, särskilt i kris och krig.',
    do: [
      'Ta in information från myndigheter: krisinformation.se, Sveriges Radio P4 och 113 13.',
      'Fråga dig vem som står bakom ett budskap och varför – och sprid inte det du inte vet är sant.',
      'Om Sverige blir angripet kommer vi aldrig att ge upp. All information om att motståndet ska upphöra är falsk.',
    ],
  },
  {
    emoji: '🫂',
    title: 'Oro och psykisk påfrestning',
    text: 'En kris som pågår länge sliter på alla. Det är normalt att känna oro.',
    do: [
      'Håll fast vid rutiner: sömn, mat och rörelse.',
      'Begränsa nyhetsflödet – det räcker att uppdatera dig några gånger om dagen.',
      'Prata med varandra, och berätta för barn vad som händer på ett sätt de förstår.',
      'Hör av dig till någon som bor ensam.',
    ],
  },
  {
    emoji: '🏘️',
    title: 'Ta hjälp av grannarna',
    text: 'Om du känner dina grannar har ni större chans att klara en kris bra.',
    do: [
      'Ha en papperslista eller chattgrupp med grannarnas nummer – frivilligt.',
      'Se över gemensamma utrymmen: kan ni ha ett krisförråd och en batteriradio i ett samlingsrum?',
      'Tänk på vilka av er som skulle behöva extra hjälp.',
      'Öva på att laga mat tillsammans på en grill.',
    ],
  },
];

export const ROUTINE = [
  'Gå igenom förrådet minst en gång om året, till exempel under den årliga Beredskapsveckan.',
  'Ät och fyll på efter hand. Bäst före-datum går ofta att passera – titta, lukta och smaka.',
  'Kontrollera vattnet och byt vid behov.',
  'Ladda powerbanks och byt batterier.',
  'Prata igenom planen med alla i hushållet: var samlas ni, vem hämtar barnen, vem hjälper en äldre granne?',
];

// ---- Varningar, skyddsrum och krig -----------------------------------------------------

export type Signal = { title: string; pattern: string; do: string[] };

export const HESA_FREDRIK_TEST = 'Tutorna testas den första helgfria måndagen i mars, juni, september och december klockan 15.00.';

export const SIGNALS: Signal[] = [
  {
    title: 'Viktigt meddelande till allmänheten (VMA)',
    pattern: 'Signal i 7 sekunder, paus i 14 sekunder – upprepas sex gånger.',
    do: [
      'Gå inomhus.',
      'Stäng fönster, dörrar och om möjligt ventilation.',
      'Lyssna på Sveriges Radio P4 eller se på tv eller text-tv.',
      'Läs på krisinformation.se eller ring 113 13.',
    ],
  },
  {
    title: 'Beredskapslarm',
    pattern: 'Signal i 30 sekunder, paus i 15 sekunder – slutar efter 5 minuter.',
    do: [
      'Gå in och lyssna på Sveriges Radio P4. Det betyder högsta beredskap i hela landet.',
      'Är du värnpliktig eller civilpliktig: ta dig genast dit din krigsplaceringsorder säger.',
      'Är du krigsplacerad på din arbetsplats: följ arbetsgivarens anvisningar.',
    ],
  },
  {
    title: 'Flyglarm',
    pattern: 'Korta signaler i en minut.',
    do: [
      'Ta dig genast till närmaste skyddsrum, källare eller annan skyddad plats.',
      'Inomhus är bättre än utomhus – helst i ett rum utan fönster.',
    ],
  },
  { title: 'Faran över', pattern: 'Lång obruten signal i 30 sekunder.', do: ['Faran är över. Fortsätt följa informationen från myndigheterna.'] },
];

export const SE_ALERT =
  'SE-Alert skickar VMA direkt till mobilen i det drabbade området – utan app eller registrering. Mobilen ger en skarp signal och vibrerar. Läs meddelandet och följ instruktionerna. Håll mobilen uppdaterad, och stäng inte av varningarna.';

// Skyddsrummen (SHELTER_FACTS, SHELTER_BAG) ligger i src/data/shelter.ts sedan 2026-12-13 (modul 44).

export const EVACUATION = [
  'Följ myndigheternas instruktioner. Vid krig beslutar länsstyrelsen om utrymning, vid olyckor räddningstjänsten eller polisen.',
  'Packa mat och vatten för några dagar, id-handlingar, bankkort, kontanter, BankID eller bankdosa, nycklar och mediciner med recept.',
  'Ta med batteriradio, mobil och laddare, varma kläder, regnkläder, ombyte och hygienartiklar.',
  'Ta med viktiga uppgifter på papper, och barnens favoritsaker.',
  'Berätta för barn och äldre vad som händer, och hjälp den som inte kan packa själv.',
  'Stäng av gas, vatten och el, stäng fönstren och lås dörren när du går.',
];

export const TOTAL_DEFENCE = [
  'Sveriges försvar består av militärt och civilt försvar – tillsammans totalförsvaret.',
  'Totalförsvarsplikt gäller från året du fyller 16 till och med året du fyller 70. Då har du skyldighet att bidra vid krigsfara och krig.',
  'Plikten kan vara värnplikt, civilplikt eller allmän tjänsteplikt – till exempel att fortsätta gå till ditt arbete om det är samhällsviktigt.',
  'Ju bättre förberedd du är, desto mer kan samhället hjälpa dem som behöver det mest.',
  'Vill du engagera dig kan du gå med i Hemvärnet eller en frivillig försvarsorganisation.',
];

export const PREP_LINKS = [
  { title: 'Hemberedskap', source: 'Krisinformation.se', url: 'https://www.krisinformation.se/din-beredskap/hemberedskap/' },
  { title: 'Hemberedskap – preppa för en vecka', source: 'Myndigheten för civilt försvar', url: 'https://www.mcf.se/sv/rad-till-privatpersoner/hemberedskap---preppa-for-en-vecka/' },
  { title: 'Om krisen eller kriget kommer', source: 'Broschyren från MCF', url: 'https://www.mcf.se/sv/rad-till-privatpersoner/broschyren-om-krisen-eller-kriget-kommer/' },
  { title: 'Mat och vatten vid kris', source: 'Livsmedelsverket', url: 'https://www.livsmedelsverket.se/hemberedskap' },
  { title: 'Bra att veta om skyddsrum – med skyddsrumskarta', source: 'Myndigheten för civilt försvar', url: 'https://www.mcf.se/sv/rad-till-privatpersoner/skyddsrum-utrymning-och-varningssystem/bra-att-veta-om-skyddsrum/' },
  { title: 'Om du behöver utrymma', source: 'Myndigheten för civilt försvar', url: 'https://www.mcf.se/sv/rad-till-privatpersoner/skyddsrum-utrymning-och-varningssystem/om-du-behover-utrymma-eller-evakuera/' },
  { title: 'Så låter varningssignalerna', source: 'Krisinformation.se', url: 'https://www.krisinformation.se/varningssystem/vma-flyglarm-och-beredskapslarm/sa-later-de-olika-varningssignalerna/' },
  { title: 'Totalförsvaret och totalförsvarsplikt', source: 'Myndigheten för civilt försvar', url: 'https://www.mcf.se/sv/rad-till-privatpersoner/sa-fungerar-vart-forsvar/totalforsvaret---du-ar-en-del-av-sveriges-beredskap/' },
  { title: 'Lilla krisinfo – för barn', source: 'Krisinformation.se', url: 'https://lilla.krisinformation.se/' },
];

export const STORAGE_PREFIX = 'homePrep:';

// ---- Strömavbrott timme för timme (fliken "Ström") -----------------------------------------
//
// Underlag (kontrollerat 2026-12-02):
// - Krisinformation.se, "Så förbereder du dig för strömavbrott" och "Lättläst: Strömavbrott":
//   kontrollera säkringarna, lyssna på P4, spara mobilens batteri, samla familjen i ett rum, öppna inte
//   frysen i onödan (den håller kylan ett par dygn), fyll flaskor med vatten om avbrottet varar mer än
//   en timme, gå till närmaste brandstation om 112 inte fungerar, slå inte på allt samtidigt när strömmen kommer.
// - MCF, "Tillgång till värme i kris" och "Brandsäkerhet vid kris och krig": levande ljus är en vanlig
//   orsak till bostadsbränder, inga ljus eller kaminer när du sover, vädra när du eldar inomhus.
// - Brandskyddsföreningen, "Preppa brandsäkert", och Krisinformation.se, "Farlig gas": använd aldrig
//   gasolvärmare, campingkök, grill eller aggregat gjorda för utomhusbruk inomhus – kolmonoxid saknar färg och lukt.
// Tillägg för modul 43, mat och värme utan el (kontrollerat 2026-12-13):
// - MCF, "Tillgång till värme i kris" och "Tillgång till mat i kris" (granskade 2026-10-01): samla hushållet i ett
//   mindre rum, täta springor, filtar för fönstren på natten, kläder i lager och sovsäck, värmekällor enligt
//   bruksanvisningen, vädra kort men ofta, tina aldrig rör med öppen låga, stormkök helst utomhus, plant på
//   obrännbart underlag och långt från skåp och köksfläkt.
// - Energimyndigheten, "Laga mat utan el – så gör du det säkert" och "Så bor du kvar vid ett längre värmeavbrott"
//   (uppdaterade 2026-01-09): mycket god ventilation om sprit- eller gasolkök används inomhus, aldrig under
//   köksfläkten, bränslet borta från köket, grill bara utomhus (kolmonoxid), stäng aldrig av ventilationen.
// - Livsmedelsverket, "Laga mat utan el": snabblagad mat, pasta i krossade tomater eller soppa, bränsle och
//   tändstickor, engångsporslin.
// GRANSKA (räddningstjänsten): att stormkök inomhus bara nämns med mycket god ventilation. MCF skriver "helst
//   utomhus", medan Lilla Krisinfo skriver "bara utomhus".

export type PowerPhase = { emoji: string; when: string; title: string; do: string[] };

export const POWER_PHASES: PowerPhase[] = [
  {
    emoji: '⏱️',
    when: 'Första timmen',
    title: 'Ta reda på vad som har hänt',
    do: [
      'Kontrollera säkringarna och jordfelsbrytaren i elcentralen. Försök inte laga något elektriskt själv.',
      'Är grannarna också utan ström? Då är det ett större avbrott. Kolla elbolagets webbplats eller ring dem.',
      'Lyssna på Sveriges Radio P4 – med batteri-, sol- eller vevradio, eller i bilen.',
      'Sätt mobilen i energisparläge och använd den bara när det behövs.',
      'Varar avbrottet mer än en timme: fyll flaskor och kärl med vatten. Vattnet kan försvinna när pumparna stannar.',
    ],
  },
  {
    emoji: '🌗',
    when: 'Första dygnet',
    title: 'Håll värmen och spara på det du har',
    do: [
      'Samla familjen i ett rum och stäng dörrarna till de andra rummen. Häng filtar för fönster och dörrar.',
      'Klä dig i flera lager, ha mössa på dig och sov i sovsäck eller under flera täcken.',
      'Ät det som finns i kylen först. Öppna inte frysen i onödan – den håller kylan ett par dygn.',
      'Ladda mobilen med powerbank eller i bilen. Ring bara 112 vid fara för liv – nätet kan vara överbelastat.',
      'Titta till grannar som kan behöva hjälp, till exempel äldre eller sjuka.',
    ],
  },
  {
    emoji: '📅',
    when: 'Flera dygn',
    title: 'Klara dig själv – och ta hjälp där det finns',
    do: [
      'Laga mat på campingkök eller grill utomhus. Ät från frysen när kylen är tom, sedan torrvaror och konserver.',
      'Är det kallt ute kan mat förvaras på balkongen.',
      'Kommunen kan öppna trygghetspunkter med information, värme, vatten och laddning. Lyssna på P4 eller kolla kommunens webbplats.',
      'Fungerar inte telefonen och du behöver hjälp akut: gå till närmaste brandstation.',
      'När strömmen kommer tillbaka: slå inte på allt på en gång och vänta med att höja värmen – annars kan nätet gå ner igen.',
    ],
  },
];

export const POWER_TOPICS: { emoji: string; title: string; points: string[] }[] = [
  {
    emoji: '🔥',
    title: 'Värme utan el',
    points: [
      'Samla hushållet i ett rum, helst ett mindre, och sov gärna tillsammans.',
      'Täta springor vid fönster och dörrar med filtar, tejp eller plast, och lägg mattor på golvet.',
      'Häng filtar för fönstren på natten och ta bort dem på dagen, så att solen värmer.',
      'Klä dig i lager med ull närmast kroppen, mössa och raggsockor. Sov i sovsäck.',
      'Värmeljus ger lite värme, men kräver uppsikt och ventilation.',
      'Har du kamin eller kakelugn: elda försiktigt, vädra kort men ofta och ha en brandvarnare med batteri.',
      'Använd aldrig gasolvärmare, terrassvärmare, grill, campingkök eller elverk för att värma bostaden. De bildar kolmonoxid, som saknar färg och lukt och kan döda.',
      'Tina aldrig frusna rör med öppen låga.',
    ],
  },
  {
    emoji: '🥫',
    title: 'Mat',
    points: [
      'Ordning: kylen först, sedan frysen, sist torrvaror och konserver.',
      'Mat som inte behöver tillagas är enklast: knäckebröd, konserver, nötter, torkad frukt.',
      'Välj mat som går fort att laga, till exempel snabbpasta eller couscous. Pasta kan kokas i krossade tomater eller soppa i stället för vatten.',
      'Ha bränsle och tändstickor hemma, och gärna engångsporslin om det blir svårt att diska.',
      'Laga helst mat utomhus. Ställ stormköket plant på ett underlag som inte brinner.',
      'Måste du laga mat inomhus på sprit- eller gasolkök: vädra mycket väl, aldrig under köksfläkten, och håll bränslet borta från köket.',
      'Grillen får bara användas utomhus – kolmonoxiden kan snabbt bli livsfarlig inomhus.',
    ],
  },
  {
    emoji: '🔋',
    title: 'Mobilen',
    points: [
      'Energisparläge, lägre ljusstyrka och flygläge när du inte behöver nätet.',
      'Ladda med powerbank, solcellsladdare eller i bilen (med motorn igång utomhus).',
      'Mobilnätet kan sluta fungera efter några timmar till ett dygn. Bestäm i förväg var familjen möts.',
    ],
  },
  {
    emoji: '🧊',
    title: 'Kyl och frys',
    points: [
      'Öppna så lite som möjligt. En full frys håller kylan längre än en halvtom.',
      'PET-flaskor med vatten i frysen hjälper till att hålla kylan – och blir dricksvatten när de tinat.',
      'Mat som har tinat och legat varm länge: släng hellre än att riskera att bli sjuk.',
    ],
  },
  {
    emoji: '🕯️',
    title: 'Brandrisk – levande ljus',
    points: [
      'Levande ljus är en vanlig orsak till bostadsbränder. Lämna dem aldrig obevakade.',
      'Släck alla ljus och stäng av kaminer innan du somnar.',
      'Ställ värmeljus glest i en hållare som inte kan börja brinna, långt från gardiner och textilier.',
      'Använd hellre ficklampa eller pannlampa – och kontrollera att brandvarnaren har batteri.',
    ],
  },
];

// ---- Matlagerkalkylator (fliken "Räkna") -------------------------------------------------
//
// Underlag (kontrollerat 2026-12-02):
// - Livsmedelsverket, "Matförråd vid kris" och Nordiska näringsrekommendationer: en vuxen med låg till
//   medelhög aktivitet behöver ungefär 1 800–2 800 kcal per dag, barn och unga 1 100–3 000 kcal beroende på ålder.
// - Vatten: WATER_MIN_L–WATER_MAX_L per person och dygn (Krisinformation.se, se ovan).
// - Kontanter: CASH_PER_ADULT per vuxen för en vecka (Riksbanken).
// - Jordbruksverket, "Krisberedskap för dig som har djur": minst en veckas förråd till djuren och
//   nödvändiga mediciner för en månad.

export const CALC_DAYS = [3, 7, 14] as const;
export const KCAL_ADULT = [1800, 2800] as const;
export const KCAL_CHILD = [1100, 3000] as const;

export type Household = { adults: number; children: number; dogs: number; cats: number; days: number };

export function supplyNeeds(h: Household) {
  const adults = Math.max(0, h.adults);
  const children = Math.max(0, h.children);
  const days = Math.max(1, h.days);
  const people = adults + children;
  return {
    people,
    days,
    waterMin: people * WATER_MIN_L * days,
    waterMax: people * WATER_MAX_L * days,
    kcalMin: (adults * KCAL_ADULT[0] + children * KCAL_CHILD[0]) * days,
    kcalMax: (adults * KCAL_ADULT[1] + children * KCAL_CHILD[1]) * days,
    cash: adults * CASH_PER_ADULT,
    pets: Math.max(0, h.dogs) + Math.max(0, h.cats),
  };
}

/** Avrundar stora tal läsbart: 17 150 → "17 000". */
export const roundKcal = (n: number) => (n >= 10000 ? Math.round(n / 1000) * 1000 : Math.round(n / 100) * 100);

// ---- Evakueringsväska (fliken "Larm och krig") -------------------------------------------
//
// Underlag (kontrollerat 2026-12-02): MCF, "Om du behöver utrymma" (mat och vatten för några dagar,
// id-handlingar, bankkort, kontanter, BankID eller bankdosa, nycklar, mediciner med recept, batteriradio,
// mobil och laddare, varma kläder, regnkläder, ombyte, hygienartiklar, viktiga uppgifter på papper,
// barnens favoritsaker) och Jordbruksverket (djurens papper och id-nummer).

export const EVAC_PREFIX = 'evacBag:';

export const EVAC_CATEGORIES: PrepCategory[] = [
  {
    id: 'evdocs',
    emoji: '🪪',
    title: 'Papper och pengar',
    why: 'Utan dem är det svårt att bevisa vem du är, betala eller få hjälp.',
    items: items('evdocs', [
      'Id-kort eller pass för alla i familjen',
      'Bankkort, kontanter och BankID eller bankdosa',
      'Viktiga uppgifter på papper: telefonnummer, försäkring, bank',
      'Nycklar till bostad och bil',
    ]),
  },
  {
    id: 'evhealth',
    emoji: '💊',
    title: 'Hälsa',
    why: 'Det kan dröja innan du kan hämta ut nya läkemedel.',
    items: items('evhealth', ['Mediciner med recept och dosett', 'Glasögon, linser eller hörapparat', 'Första hjälpen-utrustning', 'Hygienartiklar och toalettpapper']),
  },
  {
    id: 'evfood',
    emoji: '🥤',
    title: 'Mat och vatten',
    why: 'Räkna med några dagar innan du får tillgång till mat och vatten.',
    items: items('evfood', ['Vatten i flaskor', 'Mat som inte behöver tillagas eller kylas', 'Kåsa, bestick och fickkniv']),
  },
  {
    id: 'evclothes',
    emoji: '🧥',
    title: 'Kläder',
    why: 'Du vet inte var du kommer att sova eller hur länge du blir borta.',
    items: items('evclothes', ['Varma kläder, mössa och vantar', 'Regnkläder', 'Ombyte och extra strumpor', 'Bekväma skor']),
  },
  {
    id: 'evinfo',
    emoji: '📻',
    title: 'Information och ljus',
    why: 'För att höra vad myndigheterna säger och hålla kontakten.',
    items: items('evinfo', ['Batteri- eller vevradio', 'Mobil, laddare och powerbank', 'Ficklampa och extra batterier']),
  },
  {
    id: 'evfamily',
    emoji: '🧸',
    title: 'Barn och djur',
    why: 'Det som är tryggt och bekant hjälper barnen. Djuren behöver sina saker.',
    items: items('evfamily', [
      'Barnens favoritsaker, till exempel gosedjur',
      'Blöjor och barnmat om det behövs',
      'Djurens mat, mediciner, transportbur och koppel',
      'Djurens papper: vaccinationsintyg, id-nummer och veterinärens nummer',
    ]),
    tips: ['Packa väskan i förväg och ställ den där alla hittar den.'],
  },
];

export const EVAC_ITEM_IDS = allItemIds(EVAC_CATEGORIES);
