// Läkemedel, hjälpmedel och extra stöd vid kris (REDO_PLAN.md modul 45, fliken "Läkemedel och omsorg" i Hemberedskap).
//
// Underlag (kontrollerat 2026-12-13):
// - Socialstyrelsen, "Medicin för en månad" med frågor och svar, och MCF, "Medicin för en månad hemma"
//   (granskad 2026-08-27): en månads förbrukning av receptbelagda läkemedel och förbrukningsartiklar vid långvarig
//   behandling, frivilligt, undantagen (receptfritt, korta behandlingar, dospåsar, vissa narkotikaklassade),
//   äldsta förpackningen först, kontakta förskrivaren om receptet inte räcker.
// - 1177, "Husapotek" (uppdaterad 2026-08-27): förslag på innehåll, medicinskt kol bara efter samtal med
//   Giftinformationscentralen eller 112, förvaring oåtkomligt för barn och inte i badrummet, lämna gamla läkemedel på apotek.
// - 1177, Nationellt respirationscentrum (Danderyds sjukhus): planera el och batteritid för andningsutrustning,
//   håll ventilatorer laddade och vet hur batterierna laddas.
// - Krisinformation.se och MCF, "Om du har ett rörelsehinder" (MCF granskad 2026-07-17): testa vad som slutar
//   fungera utan el, reserver och extra batterier, kontakta kommunen, kontakt med grannar, pannlampa och visselpipa.
// - Krisinformation.se, "Hemberedskap" – Preppa med grannarna (uppdaterad 2026-12-12), "Trygghetspunkter"
//   (uppdaterad 2026-09-27) och "Så förbereder du dig för strömavbrott" (närmaste brandstation).
// Inte med, eftersom ingen myndighetskälla hittades: hemtjänst och trygghetslarm vid strömavbrott, och ett
// nationellt råd om syrgas eller hemdialys.
// GRANSKA: läkare, sjuksköterska eller farmaceut (läkemedel och medicinteknik), och kommunens beredskapssamordnare
// (trygghetspunkter och stöd).
import type { PrepSection } from './waterHygiene';

export const POISON_INFO_TEL = '010-456 67 00';

export const CARE_INTRO =
  'Vid en kris kan apotek, vård och hemtjänst få svårt att nå fram. Den som är beroende av läkemedel, hjälpmedel eller hjälp av andra behöver planera lite extra.';

export const CARE_SECTIONS: PrepSection[] = [
  {
    emoji: '💊',
    title: 'Medicin för en månad',
    points: [
      'Socialstyrelsen rekommenderar att ha en månads förbrukning hemma av receptbelagda läkemedel som du tar regelbundet, till exempel mot högt blodtryck, astma, diabetes eller hjärtsjukdom.',
      'Det gäller också förbrukningsartiklar, till exempel det du behöver för att mäta blodsockret.',
      'Har du redan en månads förbrukning hemma behöver du inte hämta ut mer. Använd alltid den äldsta förpackningen först.',
      'Räcker receptet inte, eller är läkemedlet slut på apoteket: kontakta den som har skrivit ut det.',
      'Undantag: receptfria läkemedel, korta behandlingar, dospåsar och vissa narkotikaklassade läkemedel.',
    ],
  },
  {
    emoji: '🩹',
    title: 'Husapotek',
    points: [
      'Plåster, kompresser, tejp, sax, elastisk binda och pincett eller fästingborttagare.',
      'Smärtstillande och febernedsättande, febertermometer, nässpray och vätskeersättning.',
      'Medel mot diarré och förstoppning, allergitabletter och hydrokortisonkräm.',
      `Medicinskt kol – men ring alltid Giftinformationscentralen (${POISON_INFO_TEL}) eller 112 innan du ger det.`,
      'Förvara läkemedel oåtkomligt för barn, gärna låst, och inte i badrummet. Lämna gamla läkemedel på apoteket.',
    ],
  },
  {
    emoji: '🔌',
    title: 'Hjälpmedel som behöver el',
    points: [
      'Tänk igenom vilka hjälpmedel som slutar fungera utan el – och testa det.',
      'Skaffa reserver till det du inte klarar dig utan, till exempel en manuell rullstol eller rullator, och extra batterier.',
      'Har du andningsutrustning hemma: håll den laddad och ta reda på hur länge batterierna räcker och hur de laddas. Fråga din mottagning.',
      'Ha pannlampa och visselpipa nära till hands.',
    ],
  },
  {
    emoji: '🤝',
    title: 'Om du behöver extra stöd',
    points: [
      'Kontakta kommunen och fråga vilken hjälp du kan få vid en kris.',
      'Se till att grannarna vet att du kan behöva hjälp, och byt telefonnummer med dem.',
      'Ta reda på var närmaste brandstation finns. Där kan du få hjälp att larma om telefonerna inte fungerar.',
      'Öva gärna på ett längre strömavbrott, så att du vet vad som fungerar.',
    ],
  },
  {
    emoji: '🏘️',
    title: 'Grannar och trygghetspunkter',
    points: [
      'Prata beredskap med grannarna, fastighetsvärden eller styrelsen, och kom överens om hur ni når varandra.',
      'Fundera på vilka av er som skulle behöva extra hjälp, och titta till dem om något händer.',
      'Kommunen kan öppna trygghetspunkter där du får värme, information och vatten och kan ladda mobilen och larma 112. De är främst till för äldre, personer med funktionsnedsättning och barn.',
      'Ta reda på i förväg om din kommun har trygghetspunkter och var de finns. De ersätter inte din egen beredskap.',
    ],
  },
];

export const CARE_LINKS = [
  { title: 'Läs mer om medicin för en månad', source: 'Socialstyrelsen', url: 'https://www.socialstyrelsen.se/medicin-for-en-manad/' },
  { title: 'Husapotek', source: '1177', url: 'https://www.1177.se/behandling--hjalpmedel/behandling-med-lakemedel/rad-om-lakemedel/husapotek/' },
  { title: 'Trygghetspunkter', source: 'Krisinformation.se', url: 'https://www.krisinformation.se/forbered-dig/hemberedskap/trygghetspunkter/' },
];
