// På vägen – vad du gör vid en trafikolycka och en viltolycka.
//
// Underlag (kontrollerat 2026-12-02):
// - Trafikverket, "Om du får stopp på bilen – varna, lämna och larma": varningsblinkers, varningstriangel
//   minst 100 meter bakom, gå vid sidan av vägen, utanför räcket. Vid fara för liv: ring alltid 112.
// - NTF, "Konsumentupplysning: Trafikant": den som haft del i en trafikolycka är skyldig att stanna kvar
//   och hjälpa skadade (2 kap. 8 § trafikförordningen).
// - Polisen, "Trafikolyckor – polisens arbete": skapa överblick (vad, var, hur många skadade), ring 112,
//   håll koll på chockade personer som kan gå iväg, lyssna på räddningspersonalen.
// - Polisen, "Viltolyckor", och Nationella Viltolycksrådet, "Så här gör du om du kolliderar med vilt"
//   (viltolycka.se): varningstriangel, ring 112 även om djuret är dött, märk platsen med viltolycksremsa
//   på den sida där djuret försvann (vid vildsvin, björn, lo och varg ca 100 meter från platsen),
//   gör inte eftersök och avliva inte själv, ange platsen exakt (trippmätaren), var nåbar på telefon.
//   Att inte anmäla en viltolycka med bl.a. älg, rådjur, vildsvin, björn, varg och lo är straffbart.
// Första hjälpen till skadade: se src/data/firstAid.ts och src/data/cpr.ts.

export const ACCIDENT_STEPS: { title: string; text: string; points: string[] }[] = [
  {
    title: 'Stanna',
    text: 'Stanna om du kan hjälpa till. Har du själv varit inblandad måste du stanna.',
    points: [
      'Parkera så att du inte själv blir påkörd och inte stoppar trafiken.',
      'Sätt på varningsblinkers och ta på dig reflexväst.',
      'Finns det redan många som hjälper och du inte har sjukvårdskunskap kan du köra vidare försiktigt.',
    ],
  },
  {
    title: 'Varna',
    text: 'Skydda olycksplatsen så att det inte händer fler olyckor.',
    points: [
      'Ställ ut varningstriangeln minst 100 meter bakom olyckan, gärna längre – särskilt efter en kurva eller ett krön.',
      'Gå vid sidan av vägen, utanför räcket om det finns ett.',
      'Be andra att hjälpa till att varna trafiken.',
    ],
  },
  {
    title: 'Larma',
    text: 'Ring 112 så fort du vet ungefär vad som har hänt.',
    points: [
      'Berätta vad som har hänt, var det är och hur många som är skadade.',
      'Ange platsen så exakt du kan: vägnummer, närmaste ort, avfarter eller skyltar. Appen 112 kan skicka din position.',
      'Lägg inte på förrän larmoperatören säger det – du får hjälp med vad du ska göra.',
    ],
  },
  {
    title: 'Rädda',
    text: 'Hjälp de skadade så gott du kan, utan att utsätta dig själv för fara.',
    points: [
      'Ta reda på hur många som är skadade och hur. Börja med den som är medvetslös eller inte andas.',
      'Flytta bara en skadad person om hen är i akut fara, till exempel av brand eller trafik.',
      'Medvetslös men andas normalt: stabilt sidoläge. Andas inte normalt: starta HLR.',
      'Stoppa kraftiga blödningar genom att trycka hårt mot såret.',
      'Håll de skadade varma, och håll koll på chockade personer – de kan gå ut i vägen eller in i skogen.',
      'När räddningstjänsten kommer: berätta vad du har sett och gjort, och gör det de säger.',
    ],
  },
];

export const WILDLIFE_STEPS: { title: string; text: string }[] = [
  { title: 'Stanna och varna', text: 'Stanna så snart du kan på ett säkert ställe. Sätt på varningsblinkers och ställ ut varningstriangeln.' },
  {
    title: 'Ring 112',
    text: 'Ring 112 och berätta att det är en viltolycka – även om djuret verkar oskadat, har sprungit iväg eller ligger dött. Säg var det hände, vilket djur och åt vilket håll det försvann.',
  },
  {
    title: 'Märk platsen',
    text: 'Häng upp en viltolycksremsa vid vägkanten på den sida där djuret försvann – även om djuret ligger dött. Vid vildsvin, björn, lo eller varg: sätt remsan ungefär 100 meter från platsen. Har du ingen remsa: märk med något annat som syns.',
  },
  {
    title: 'Rör inte djuret',
    text: 'Gå inte efter ett skadat djur och försök inte avliva det. Det kan vara farligt för dig och ge djuret mer lidande. En eftersöksjägare kommer.',
  },
  {
    title: 'Var nåbar',
    text: 'Håll telefonen på – eftersöksjägaren eller polisen kan behöva ringa dig.',
  },
];

export const WILDLIFE_FACTS = [
  'Det är straffbart att inte anmäla en viltolycka med bland annat älg, rådjur, vildsvin, björn, varg och lo.',
  'Försäkringsbolaget kan kräva att olyckan har anmälts via 112.',
  'Har du kört på en hund: kontakta ägaren eller polisen via 112. Försök inte avliva den själv – en veterinär ska bedöma skadan.',
  'Vet du inte exakt var du är? Nollställ trippmätaren och kör till en plats du känner igen, till exempel en korsning – då kan du säga hur långt bort det hände.',
  'Viltolyckor är vanligast i gryning och skymning, särskilt på hösten. Sänk farten där det finns viltstängsel som tar slut eller skyltar om vilt.',
];

export const ROAD_LINKS = [
  { title: 'Så här gör du om du kolliderar med vilt', source: 'Nationella Viltolycksrådet', url: 'https://www.viltolycka.se/information/krock/' },
  { title: 'Viltolyckor', source: 'Polisen', url: 'https://polisen.se/lagar-och-regler/trafik-och-fordon/viltolyckor/' },
  {
    title: 'Om du får stopp på bilen – varna, lämna och larma',
    source: 'Trafikverket',
    url: 'https://www.trafikverket.se/resa-och-trafik/trafiksakerhet/sakerhet-pa-vag/om-du-far-stopp-pa-bilen--varna-lamna-och-larma/',
  },
];
