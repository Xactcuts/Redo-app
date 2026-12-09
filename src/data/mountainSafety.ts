// Fjällsäkerhet – larma fjällräddningen och råd för fjällvandrare.
//
// Underlag (kontrollerat 2026-11-30):
// - Polisen, "Fjällräddarna" (granskad 16 september 2026): polisen leder räddningsinsatser i
//   fjällen, ring alltid 112 vid nöd, 114 14 för det som inte är akut.
// - Fjällsäkerhetsrådet (Naturvårdsverket): Sommar i fjällen, Telefon i fjällen (hjälptelefoner),
//   Nödbivack, Nödlådor, Rastskydd, Fjällkartor, Din friluftsutrustning på fjället, Vädervarningar.
// - Naturvårdsverket, "Säkerhet i fjällen" (lavinprognoser) och pressmeddelande 2025-07-10.
// - Svenska Turistföreningen (STF): Mountain safety, Wade safely och packlistor.
// Råden om nedkylning och förfrysning bygger på allmän första hjälpen-kunskap – låt någon med
// medicinsk kunskap och fjällräddningen granska texterna före publicering.
import { allItemIds, prepItems as items, type PrepCategory } from './checklist';

export const STORAGE_PREFIX = 'mountain:';

// ---- Larma -------------------------------------------------------------------------------

export const ALARM_STEPS = [
  'Ring 112 och säg att det gäller fjällräddning. Polisen leder fjällräddningen och svarar dygnet runt.',
  'Saknas täckning: använd närmaste hjälptelefon. De finns i de flesta fjällstugor och rastskydd – även utanför säsong – och är utmärkta med en telefonsymbol på fjällkartan.',
  'Nödsamtal till 112 kan gå fram via en annan operatörs nät än ditt eget. Prova ändå, gärna från en höjd eller en öppen plats.',
  'Kan ni inte larma alls: stanna hos den skadade om ni är ensamma. Är ni flera kan någon gå efter hjälp – helst två tillsammans, och med positionen nedskriven.',
];

/** Det larmoperatören behöver veta. */
export const ALARM_QUESTIONS = [
  'Vad har hänt – och om någon är skadad eller sjuk.',
  'Var ni är – läs upp koordinaterna ovan, och säg närmaste stuga, led eller sjö.',
  'Hur många ni är och vilken utrustning ni har (vindsäck, tält, mat, värme).',
  'Hur vädret och sikten är just nu.',
  'Ditt telefonnummer – och hur mycket batteri du har kvar.',
];

export const WHILE_WAITING = [
  'Stanna där ni är, om inte platsen är farlig. Det är mycket lättare att hitta någon som står still.',
  'Skydda mot vind och kyla: kryp in i vindsäcken och sitt på ryggsäck eller liggunderlag – aldrig direkt på marken eller snön.',
  'Markera platsen tydligt, till exempel med skidor och stavar uppställda i kors, och något färgglatt.',
  'Spara batteriet: stäng av appar du inte behöver, men ha telefonen på och nära kroppen så att den inte kyls ut.',
  'Räkna med att det kan ta tid. Väder, avstånd och andra larm avgör hur snabbt helikopter eller fjällräddare kan komma.',
];

export const HELP_PHONE_NOTE =
  'Hjälptelefonen kopplar till en larmcentral, inte till ett vanligt nummer. Den är inte bara till för olyckor – ring också om du är försenad, känner dig osäker eller vill ha råd. Det kan förhindra en onödig räddningsinsats och lugna dina anhöriga.';

export const NOT_URGENT =
  'Inte akut? Ring polisen på 114 14 och säg att det gäller fjällräddning – till exempel om någon du väntar på är försenad men inget tyder på fara ännu.';

export const MOUNTAIN_SMS = (pos: string, sweref: string, link: string) =>
  `NÖDLÄGE I FJÄLLEN. Jag behöver hjälp. Position: ${pos}. Fjällkartan (SWEREF 99 TM): ${sweref}. Karta: ${link} – Ring 112 och begär fjällräddning om du inte når mig.`;

// ---- Före turen ------------------------------------------------------------------------------

export const PLAN_STEPS = [
  'Planera på fjällkartan: markera vägen, titta på höjdkurvorna, leta upp rastskydd och stugor, och markera reträttvägar om vädret blir sämre.',
  'Börja med en tur som passar din kondition och erfarenhet. Ungefär 10–15 km om dagen är lagom för vuxna som inte är vana – runt 5 km med barn. Det går ofta långsammare än man tror.',
  'Kolla väderprognosen och SMHI:s varningar, och lavinprognosen på vintern. Respektera alltid utfärdade fjällvädervarningar.',
  'Berätta för någon hemma vilken väg du tänkt gå, vilka som är med, vilken utrustning ni har och när ni räknas vara tillbaka. Skriv i stugornas gästböcker.',
  'Lova inte att ringa om du inte vet att det finns täckning – det skapar bara onödig oro.',
  'Fråga erfarna personer, till exempel stugvärdar, om vägval, vattenstånd och broar.',
  'Lär dig läsa karta och kompass innan turen. Mobil och GPS får inte ersätta dem – de behöver varken ström eller täckning.',
];

export const CATEGORIES: PrepCategory[] = [
  {
    id: 'mnav',
    emoji: '🧭',
    title: 'Hitta och larma',
    why: 'Mobilen fungerar inte överallt. Karta och kompass fungerar alltid.',
    items: items('mnav', [
      'Fjällkarta, gärna på fukttåligt papper',
      'Kompass',
      'Laddad mobiltelefon i ett vattentätt fodral',
      'Powerbank och laddkabel',
      'Pannlampa eller ficklampa',
    ]),
    tips: ['Kartor är färskvara – leder ändras. Kontrollera att din karta är aktuell.'],
  },
  {
    id: 'msafe',
    emoji: '🩹',
    title: 'Säkerhet och första hjälpen',
    why: 'För att klara dig själv och hjälpa andra tills hjälpen kommer.',
    items: items('msafe', [
      'Förbandslåda',
      'Skavsårsplåster och tejp',
      'Kniv',
      'Tändstickor eller tändare och ett ljus',
      'Sittunderlag',
      'Solskydd och solglasögon',
    ]),
  },
  {
    id: 'mcloth',
    emoji: '🧥',
    title: 'Kläder i lager',
    why: 'Håll dig varm och torr. Undvik bomull – den kyler när den blir blöt.',
    items: items('mcloth', [
      'Underställ i ull eller syntet',
      'Mellanlager, till exempel fleece eller ulltröja',
      'Vind- och vattentätt skal med huva',
      'Varmt rastplagg, till exempel en lätt dunjacka',
      'Mössa och vantar som tål vind och väta',
      'Extra strumpor',
      'Ingångna kängor eller pjäxor',
    ]),
  },
  {
    id: 'mfood',
    emoji: '🥪',
    title: 'Mat och dryck',
    why: 'Den som är mätt och har druckit håller värmen och orkar mer.',
    items: items('mfood', ['Matsäck och något energirikt', 'Vattenflaska', 'Termos med något varmt']),
    tips: ['Vintertid: lägg vattenflaskan i en ullstrumpa så att den inte fryser.'],
  },
  {
    id: 'mwinter',
    emoji: '❄️',
    title: 'Extra på vintern',
    why: 'Vid oväder går det fortare att krypa in i en vindsäck än att gräva en snögrop.',
    items: items('mwinter', [
      'Vindsäck',
      'Snöspade',
      'Skidglasögon',
      'Extra par vantar',
      'Liggunderlag',
    ]),
  },
  {
    id: 'msummer',
    emoji: '🦟',
    title: 'Extra på sommaren',
    why: 'Även på sommaren kan det bli regn, hård vind och kyla.',
    items: items('msummer', ['Regnkläder', 'Myggmedel', 'Keps eller solhatt']),
  },
];

export const ALL_ITEM_IDS = allItemIds(CATEGORIES);

// ---- Råd ------------------------------------------------------------------------------------------

export type Advice = { id: string; emoji: string; title: string; points: string[] };

export const ADVICE: Advice[] = [
  {
    id: 'weather',
    emoji: '🌨️',
    title: 'Om vädret slår om',
    points: [
      'Fjällvädret kan ändras snabbt – var beredd på regn, hård vind och dålig sikt även på sommaren.',
      'Vänd om i tid. Det är aldrig fel att avbryta när du är osäker eller trött.',
      'Sök skydd i närmaste stuga eller rastskydd om det går. Gå inte vidare i snöstorm utan sikt.',
      'Håll ihop gruppen. Gå inte ifrån varandra.',
    ],
  },
  {
    id: 'bivouac',
    emoji: '⛺',
    title: 'Nödbivack – skydd vid hårt väder',
    points: [
      'Börja skydda er i god tid. När man är trött och orolig tar allt längre tid.',
      'Kryp in i vindsäcken – det går fortare än att gräva en snögrop. Sitt på ryggsäck eller underlag.',
      'Behåll lugnet. Ät och drick, och håll er nära varandra för värmens skull.',
      'Markera platsen ordentligt med uppställda skidor och stavar, gärna en halsduk vid närmaste ledkryss.',
      'Träna hemma: sätt upp vindsäcken i snön, eller gräv en snögrop i trädgården.',
    ],
  },
  {
    id: 'shelter',
    emoji: '🛖',
    title: 'Rastskydd och nödlådor',
    points: [
      'Rastskydd är till för vila och skydd mot dåligt väder, inte för planerade övernattningar.',
      'Använd aldrig campingkök inomhus – förbränningen kan ge kolmonoxidförgiftning.',
      'Kaminen bara i nödfall: kontrollera att ventilationen är öppen och elda högst 2–3 timmar i sträck.',
      'Stäng dörren ordentligt när du går, annars kan den blåsa sönder.',
      'I många rastskydd finns nödlådor med nödmat, kokkärl, sjukvårdsartiklar och verktyg. Följ anvisningarna så att lådan fylls på igen.',
    ],
  },
  {
    id: 'cold',
    emoji: '🥶',
    title: 'Kyla, nedkylning och förfrysning',
    points: [
      'Tecken på nedkylning: huttrar, blir klumpig, trött, förvirrad eller slutar prata. Den som slutar huttra kan vara allvarligt nedkyld – larma 112.',
      'Skydda mot vind och väta, byt till torra kläder och isolera från marken. Packa in personen i sovsäck eller vindsäck, gärna tillsammans med någon som är varm.',
      'Ge varm, söt dryck om personen är vaken och kan svälja.',
      'Förfrysning – vita, stela fläckar på kinder, näsa, fingrar eller tår: värm med kroppsvärme, till exempel handen eller i en armhåla. Gnid inte med snö.',
      'Håll koll på varandra, särskilt på barn – de kyls ner fortare.',
    ],
  },
  {
    id: 'wade',
    emoji: '🌊',
    title: 'Vadning över vattendrag',
    points: [
      'Strömmande vatten är en av de största riskerna i fjällen. Vid markerade leder finns oftast broar – använd dem.',
      'Kan du gå runt? Uppströms kan flera mindre bäckar vara lättare. Vattnet från snö och glaciärer är ofta lägst tidigt på morgonen.',
      'Korsa där det är brett – där är vattnet oftast grundast och strömmen svagast. Inte om vattnet går över knäna.',
      'Lossa höftbältet så att du snabbt kan ta av ryggsäcken om du faller.',
      'Gå aldrig barfota. Ha en stav eller stadig pinne som stöd och gå snett mot strömmen.',
    ],
  },
  {
    id: 'avalanche',
    emoji: '🏔️',
    title: 'Laviner',
    points: [
      'Lavinprognoser för sex fjällområden publiceras varje dag kl. 18 från mitten av december till mitten av maj. Läs dem innan du ger dig ut.',
      'Undvik branta sluttningar och raviner – och området nedanför dem – när lavinfaran är förhöjd.',
      'Ska du åka eller gå i lavinterräng: gå en lavinkurs och bär sändare, sond och spade. Alla i gruppen behöver kunna använda dem.',
      'Har någon tagits av en lavin: ring 112 direkt och börja leta där personen senast syntes.',
    ],
  },
];

export const MOUNTAIN_LINKS = [
  { title: 'Fjällsäkerhetsrådet – förbered fjällturen', source: 'Naturvårdsverket', url: 'https://www.fjallsakerhetsradet.se/forbered-fjallturen/' },
  { title: 'Lavinprognoser', source: 'Naturvårdsverket', url: 'https://lavinprognoser.se/' },
  { title: 'Väderprognoser och varningar', source: 'SMHI', url: 'https://www.smhi.se/vader/prognoser-och-varningar' },
  { title: 'Min karta – fjällkartor på nätet', source: 'Lantmäteriet', url: 'https://minkarta.lantmateriet.se/' },
  { title: 'Packlistor för fjället', source: 'Svenska Turistföreningen', url: 'https://www.swedishtouristassociation.com/guides/lists-for-packing/' },
  { title: 'Fjällräddarna', source: 'Polisen', url: 'https://polisen.se/om-polisen/polisens-arbete/fjallraddarna/' },
];
