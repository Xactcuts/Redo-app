// Bilen på vintern – utrustning och vad du gör om olyckan är framme.
//
// Underlag (kontrollerat 2026-11-30):
// - Trafikverket, "Om du får stopp på bilen – varna, lämna och larma".
// - Trafikverket/Trafik Stockholm, "Vinterrusta dig och din bil" (12 november 2025).
// - Trafikverket/Trafik Göteborg, "Bra att ha i bilen vintertid" (7 november 2025).
// - Transportstyrelsen, "Vinterdäck" (uppdaterad 2026-05-27).
// Råden om kolmonoxid när bilen står fast i snö bygger på allmän säkerhetskunskap
// (avgaser innehåller kolmonoxid) – låt räddningstjänst eller liknande granska dem.
//
// Elbil i kyla (fliken Elbil, Premium – kontrollerat 2026-12-02):
// - Myndigheterna (Trafikverket, Transportstyrelsen, Energimyndigheten) har inga samlade råd om elbil i
//   kyla. Råden bygger på tillverkarnas instruktionsböcker och vägledningar (Polestar, Volvo, Kia, Hyundai)
//   och motorpress: ett kallt batteri ger kortare räckvidd och laddar långsammare, förvärm medan bilen är
//   ansluten, sätes- och rattvärme drar mindre än kupévärmen, kontrollera däcktrycket.
// - Starthjälp: 12-voltsbatteriet startar elbilens system. Flera tillverkare (t.ex. Polestar) anger att
//   bilens startpunkter bara är till för att ta emot starthjälp – inte för att ge starthjälp till en annan
//   bil. Vissa bilar har andra batterier än 12 V. Följ alltid instruktionsboken.
// Räckviddssiffror varierar mycket mellan bilmodeller och anges därför inte som exakta värden.
// GRANSKA: motorkunnig person (t.ex. bilprovning eller vägassistans) – fliken Elbil.
import { allItemIds, prepItems as items, type PrepCategory } from './checklist';

export const STORAGE_PREFIX = 'winterCar:';

export const CATEGORIES: PrepCategory[] = [
  {
    id: 'warn',
    emoji: '⚠️',
    title: 'Synas och varna',
    why: 'Om du får stopp måste andra se dig i tid – särskilt i mörker och snöyra.',
    items: items('warn', ['Varningstriangel', 'Reflexväst – gärna en till varje person i bilen', 'Ficklampa eller pannlampa med fungerande batterier']),
    tips: ['Ställ ut triangeln minst 100 meter bakom bilen, gärna längre. Gå vid sidan av vägen, utanför räcket om det finns ett.'],
  },
  {
    id: 'snow',
    emoji: '❄️',
    title: 'Snö och halka',
    why: 'För att se ut, komma loss och få fäste.',
    items: items('snow', [
      'Isskrapa och mjuk borste',
      'Snöskyffel',
      'Flaska eller påse med grus eller sand – för fäste om du slirar',
      'Snökedjor',
      'Extra spolarvätska för vinter',
    ]),
  },
  {
    id: 'help',
    emoji: '🔧',
    title: 'Hjälp på vägen',
    why: 'Med rätt utrustning kan du hjälpa både dig själv och andra.',
    items: items('help', [
      'Startkablar',
      'Bogseringslina',
      'Nummer till bilbärgare – ingår ofta i bilförsäkringen',
      'Nummer till ditt försäkringsbolag',
    ]),
  },
  {
    id: 'warm',
    emoji: '🧣',
    title: 'Hålla värmen',
    why: 'Står du still kan bilen bli kall fort. Kläder och filtar värmer utan motor.',
    items: items('warm', ['Varm filt eller nödsovsäck', 'Varma kläder, mössa och vantar', 'Värmeljus och tändare eller tändstickor']),
    tips: ['Använd värmeljus försiktigt: i en stadig hållare, aldrig nära textilier och aldrig när du sover.'],
  },
  {
    id: 'supply',
    emoji: '🥤',
    title: 'Mat, vatten och el',
    why: 'En kö eller ett snöoväder kan ta många timmar.',
    items: items('supply', [
      'Vatten eller annan dryck',
      'Något energirikt: nötter, knäckebröd eller liknande',
      'Powerbank och laddare för telefonen i bilen',
      'Nödvändiga mediciner',
    ]),
  },
  {
    id: 'firstaid',
    emoji: '🩹',
    title: 'Första hjälpen',
    why: 'För att kunna ta hand om dig själv och andra tills hjälpen kommer.',
    items: items('firstaid', ['Första hjälpen-kit']),
  },
];

export const ALL_ITEM_IDS = allItemIds(CATEGORIES);

export const BEFORE_TRIP = [
  'Följ väder- och trafikprognoser. Ge dig inte ut i onödan vid svåra väderförhållanden.',
  'Tanka eller ladda – aldrig under halv tank eller halvt batteri, även med elbil.',
  'Kontrollera att alla lampor lyser och att torkarbladen är hela.',
  'Var utvilad, och ge dig iväg i god tid.',
  'Ta med en laddad mobiltelefon, vatten och mediciner du behöver.',
  'Efterdra hjulmuttrarna efter däckbytet – ett lossnat hjul är livsfarligt.',
];

export const STOP_STEPS = [
  { title: 'Varna', text: 'Sätt på varningsblinkers och ställ ut varningstriangeln minst 100 meter bakom bilen. Varningstriangel ska alltid ställas ut där hastighetsgränsen är högre än 50 km/h.' },
  { title: 'Lämna', text: 'Det är inte säkert att stanna i bilen eller på vägen. Gå bort från vägen – utanför räcket om det finns ett.' },
  { title: 'Larma', text: 'Ring bilbärgare. Vid fara för liv – ring alltid 112.' },
];

export const STUCK_INTRO =
  'Står hela trafiken still i en kö eller ett snöoväder är det oftast säkrast att stanna i bilen. Har du fått stopp ensam på en väg där andra kör: varna, lämna och larma.';

export const STUCK_ADVICE = [
  'Håll avgasröret fritt från snö – innan du startar motorn och hela tiden medan den går. Avgaser innehåller kolmonoxid, som varken syns eller luktar.',
  'Kör motorn i korta stunder för värme, med ett fönster lite öppet.',
  'Använd aldrig campingkök eller gasolvärmare inne i bilen.',
  'Klä på dig, använd filtar och sitt nära varandra. Rör på armar och ben ibland.',
  'Spara på bränsle eller batteri. Spara också mobilens batteri.',
  'Har du elbil: värmen drar el även när bilen står still. Sänk kupétemperaturen några grader och använd sätes- och rattvärme – de drar mindre. Ring bärgning i god tid innan batteriet tar slut.',
  'Lyssna på Sveriges Radio P4 för trafikinformation.',
  'Får du huvudvärk, yrsel eller illamående: stäng av motorn, vädra och ring 112.',
];

export const ACCIDENT = [
  'Ring 112 om någon är skadad eller i fara.',
  'Varna andra: varningsblinkers, varningstriangel och reflexväst.',
  'Krockar du med vilt: märk ut platsen och ring 112. Tänk på din egen säkerhet först.',
  'Ta hand om de skadade tills hjälpen kommer. Håll dem varma – kylan är farlig för den som är skadad.',
];

export const TYRE_RULES = [
  'Från 1 december till 31 mars ska personbilar ha vinterdäck när det är vinterväglag.',
  'Vinterväglag är snö, is, snömodd eller frost på någon del av vägen. Polisen avgör om det råder vinterväglag.',
  'Vinterdäcken ska ha minst 3 mm mönsterdjup under den perioden.',
  'Dubbdäck är tillåtna 1 oktober–15 april, och även utanför den tiden om det är eller väntas bli vinterväglag.',
  'Dubbfria vinterdäck ska vara märkta med symbolen alptopp och snöflinga.',
];

export const WINTER_LINKS = [
  { title: 'Om du får stopp på bilen – varna, lämna och larma', source: 'Trafikverket', url: 'https://www.trafikverket.se/resa-och-trafik/trafiksakerhet/sakerhet-pa-vag/om-du-far-stopp-pa-bilen--varna-lamna-och-larma/' },
  { title: 'Vinterrusta dig och din bil', source: 'Trafik Stockholm (Trafikverket)', url: 'https://trafiken.nu/stockholm/nyheter/2025/november/vinterrusta-dig-och-din-bil/' },
  { title: 'Bra att ha i bilen vintertid', source: 'Trafik Göteborg (Trafikverket)', url: 'https://trafiken.nu/goteborg/nyheter/2025/november/bra-att-ha-i-bilen-vintertid/' },
  { title: 'Vinterdäck', source: 'Transportstyrelsen', url: 'https://www.transportstyrelsen.se/sv/vagtrafik/fordon/fordonsregler/dack/vinterdack/' },
];

export const EV_SECTIONS: { id: string; emoji: string; title: string; points: string[] }[] = [
  {
    id: 'range',
    emoji: '🔋',
    title: 'Räckvidd i kyla',
    points: [
      'Ett kallt batteri ger kortare räckvidd. I sträng kyla kan räckvidden bli betydligt kortare än vanligt – räkna med marginal.',
      'Kupévärmen drar mycket el. Sätes- och rattvärme värmer dig med mindre energi.',
      'Kör jämnt och lite lugnare. Hög fart och kraftiga accelerationer drar extra mycket i kyla.',
      'Kontrollera däcktrycket oftare – det sjunker när det blir kallt, och lågt tryck ökar förbrukningen.',
      'Planera längre resor med laddstopp, och ha en reservplan om en laddare är upptagen eller trasig.',
    ],
  },
  {
    id: 'preheat',
    emoji: '🌡️',
    title: 'Förvärm medan kabeln sitter i',
    points: [
      'Förvärm bilen med appen eller timern medan den är ansluten till laddning. Då tas värmen från elnätet i stället för från batteriet.',
      'Ett varmt batteri ger bättre räckvidd och laddar snabbare.',
      'Står bilen i garage blir batteriet inte lika kallt.',
      'Skrapa och borsta ändå rutorna och taket – förvärmning tar inte alltid bort is och snö.',
    ],
  },
  {
    id: 'charge',
    emoji: '🔌',
    title: 'Laddning i kyla',
    points: [
      'Snabbladdning går långsammare när batteriet är kallt. Många bilar kan förvärma batteriet om du väljer laddstationen som mål i bilens navigation.',
      'Ladda gärna strax innan du åker, så är batteriet varmare när du startar.',
      'Låt inte batteriet bli nästan tomt när det är kallt. Ha laddning kvar för värme om du blir stående.',
      'Håll laddkontakten och luckan fria från snö och is.',
    ],
  },
  {
    id: 'jump',
    emoji: '⚡',
    title: 'Starthjälp och 12-voltsbatteriet',
    points: [
      'Även elbilar har ett litet 12-voltsbatteri som startar bilens system. Blir det urladdat går bilen inte att starta, hur mycket det än finns i det stora batteriet.',
      'Kyla och många korta resor tar hårt på 12-voltsbatteriet.',
      'Läs i instruktionsboken var startpunkterna sitter och hur du gör. Vissa bilar har andra batterier än 12 V.',
      'Många elbilar får inte användas för att ge starthjälp till en annan bil – kontrollera i instruktionsboken innan du hjälper någon.',
      'Rör aldrig de orange högspänningskablarna.',
    ],
  },
  {
    id: 'tyre',
    emoji: '🛞',
    title: 'Punktering och däckbyte',
    points: [
      'Många elbilar har inget reservhjul, utan en reparationssats eller ingenting alls. Ta reda på vad din bil har innan du behöver det.',
      'Elbilar är tunga. Domkraften måste klara bilens vikt och sättas på rätt lyftpunkt – se instruktionsboken.',
      'Byt aldrig däck på en trafikerad väg. Varna, lämna och larma – ring vägassistans.',
    ],
  },
];
